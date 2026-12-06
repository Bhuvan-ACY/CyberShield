import { createClient } from 'npm:@supabase/supabase-js@2.49.1';
import { retrievePublicHtmlSafely } from './security.ts';
import { extractWebsiteSnapshotFromHtml } from './extractor.ts';
import { InspectWebsiteResponse, WebsiteInspectionExtraction } from './types.ts';

const MAX_REQUEST_PAYLOAD_BYTES = 10 * 1024;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 10;
const MAX_CONCURRENT_PER_USER = 2;

interface RateWindowEntry {
  timestamps: number[];
  activeRequests: number;
}

const rateLimiterStore = new Map<string, RateWindowEntry>();

function buildCorsHeaders(): Record<string, string> {
  return {
    'Access-Control-Allow-Origin': Deno.env.get('ALLOWED_ORIGIN') ?? '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json; charset=utf-8',
  };
}

function jsonResponse(body: unknown, status: number, corsHeaders: Record<string, string>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: corsHeaders,
  });
}

function acquireRateLimitSlot(actorKey: string): { allowed: boolean; message?: string } {
  const now = Date.now();
  const entry = rateLimiterStore.get(actorKey) || { timestamps: [], activeRequests: 0 };

  entry.timestamps = entry.timestamps.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);

  if (entry.activeRequests >= MAX_CONCURRENT_PER_USER) {
    return {
      allowed: false,
      message: 'Too many concurrent website inspections in progress. Please wait for the active scan to finish.',
    };
  }

  if (entry.timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    return {
      allowed: false,
      message: 'Rate limit exceeded (maximum 10 website inspections per minute). Passive URL structure analysis remains available.',
    };
  }

  entry.timestamps.push(now);
  entry.activeRequests += 1;
  rateLimiterStore.set(actorKey, entry);
  return { allowed: true };
}

function releaseRateLimitSlot(actorKey: string): void {
  const entry = rateLimiterStore.get(actorKey);
  if (!entry) return;
  entry.activeRequests = Math.max(0, entry.activeRequests - 1);
  rateLimiterStore.set(actorKey, entry);
}

Deno.serve(async (req: Request): Promise<Response> => {
  const corsHeaders = buildCorsHeaders();

  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return jsonResponse(
      { ok: false, errorCode: 'INVALID_URL', errorMessage: 'Method not allowed. Use POST.' },
      405,
      corsHeaders
    );
  }

  // Enforce payload size limit (RULE-111: <= 10 KB)
  const contentLengthHeader = req.headers.get('content-length');
  if (contentLengthHeader && Number(contentLengthHeader) > MAX_REQUEST_PAYLOAD_BYTES) {
    return jsonResponse(
      { ok: false, errorCode: 'INVALID_URL', errorMessage: 'Request payload too large.' },
      400,
      corsHeaders
    );
  }

  let rawBodyText = '';
  try {
    rawBodyText = await req.text();
    if (rawBodyText.length > MAX_REQUEST_PAYLOAD_BYTES) {
      return jsonResponse(
        { ok: false, errorCode: 'INVALID_URL', errorMessage: 'Request payload exceeds 10 KB limit.' },
        400,
        corsHeaders
      );
    }
  } catch {
    return jsonResponse(
      { ok: false, errorCode: 'INVALID_URL', errorMessage: 'Malformed HTTP request body.' },
      400,
      corsHeaders
    );
  }

  let body: { url?: unknown };
  try {
    body = JSON.parse(rawBodyText) as { url?: unknown };
  } catch {
    return jsonResponse(
      { ok: false, errorCode: 'INVALID_URL', errorMessage: 'Request body must be valid JSON.' },
      400,
      corsHeaders
    );
  }

  if (!body || typeof body.url !== 'string' || !body.url.trim()) {
    return jsonResponse(
      { ok: false, errorCode: 'INVALID_URL', errorMessage: 'A valid target URL string is required.' },
      400,
      corsHeaders
    );
  }

  // Verify requesting user JWT when Supabase auth config is present
  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY');
  const allowAnon = Deno.env.get('ALLOW_UNAUTHENTICATED_INSPECTION') === 'true';

  let actorKey = 'anon:' + (req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown');

  if (supabaseUrl && supabaseAnonKey && !allowAnon) {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return jsonResponse(
        {
          ok: false,
          errorCode: 'AUTH_REQUIRED',
          errorMessage: 'Authentication is required to run controlled website content inspection.',
        },
        401,
        corsHeaders
      );
    }

    try {
      const supabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
        global: { headers: { Authorization: authHeader } },
        auth: { persistSession: false, autoRefreshToken: false },
      });
      const { data, error } = await supabaseClient.auth.getUser();
      if (error || !data?.user) {
        return jsonResponse(
          {
            ok: false,
            errorCode: 'AUTH_REQUIRED',
            errorMessage: 'Your session is invalid or expired. Please sign in again.',
          },
          401,
          corsHeaders
        );
      }
      actorKey = `user:${data.user.id}`;
    } catch {
      return jsonResponse(
        {
          ok: false,
          errorCode: 'AUTH_REQUIRED',
          errorMessage: 'Authentication verification failed.',
        },
        401,
        corsHeaders
      );
    }
  }

  const slot = acquireRateLimitSlot(actorKey);
  if (!slot.allowed) {
    const rateLimitedExtraction: WebsiteInspectionExtraction = {
      submittedUrl: body.url.trim(),
      normalizedUrl: body.url.trim(),
      domain: '',
      status: 'blocked_by_policy',
      forms: [],
      passwordFieldCount: 0,
      sensitiveFieldCount: 0,
      links: [],
      externalLinkCount: 0,
      brandReferences: [],
      errorCode: 'RATE_LIMIT_EXCEEDED',
      errorMessage: slot.message,
    };
    return jsonResponse(
      { ok: false, extraction: rateLimitedExtraction } satisfies InspectWebsiteResponse,
      429,
      corsHeaders
    );
  }

  try {
    const retrieval = await retrievePublicHtmlSafely(body.url);

    if (!retrieval.ok || !retrieval.html) {
      const failedExtraction: WebsiteInspectionExtraction = {
        submittedUrl: retrieval.submittedUrl,
        normalizedUrl: retrieval.normalizedUrl || retrieval.submittedUrl,
        domain: '',
        status: retrieval.status,
        forms: [],
        passwordFieldCount: 0,
        sensitiveFieldCount: 0,
        links: [],
        externalLinkCount: 0,
        brandReferences: [],
        errorCode: retrieval.errorCode || 'RETRIEVAL_FAILED',
        errorMessage: retrieval.errorMessage || 'Could not retrieve webpage content.',
      };
      return jsonResponse(
        { ok: false, extraction: failedExtraction } satisfies InspectWebsiteResponse,
        200,
        corsHeaders
      );
    }

    const extraction = extractWebsiteSnapshotFromHtml({
      html: retrieval.html,
      submittedUrl: retrieval.submittedUrl,
      normalizedUrl: retrieval.normalizedUrl || retrieval.submittedUrl,
      finalUrl: retrieval.finalUrl || retrieval.normalizedUrl || retrieval.submittedUrl,
      httpStatus: retrieval.httpStatus || 200,
      contentType: retrieval.contentType || 'text/html',
      redirectChain: retrieval.redirectChain,
      byteLength: retrieval.byteLength,
      transportSecurityNote: retrieval.transportSecurityNote,
    });

    return jsonResponse(
      { ok: extraction.status === 'completed' || extraction.status === 'partially_completed', extraction } satisfies InspectWebsiteResponse,
      200,
      corsHeaders
    );
  } catch {
    const safeErrorExtraction: WebsiteInspectionExtraction = {
      submittedUrl: body.url.trim(),
      normalizedUrl: body.url.trim(),
      domain: '',
      status: 'failed',
      forms: [],
      passwordFieldCount: 0,
      sensitiveFieldCount: 0,
      links: [],
      externalLinkCount: 0,
      brandReferences: [],
      errorCode: 'RETRIEVAL_FAILED',
      errorMessage: 'An unexpected error occurred while safely inspecting website content.',
    };
    return jsonResponse(
      { ok: false, extraction: safeErrorExtraction } satisfies InspectWebsiteResponse,
      200,
      corsHeaders
    );
  } finally {
    releaseRateLimitSlot(actorKey);
  }
});
