import { executeControlledWebsiteInspection } from './_controlledInspector.mjs';

const MAX_BODY_BYTES = 10 * 1024;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 15;
const MAX_CONCURRENT_INSPECTIONS = 4;

const rateBuckets = new Map();
let activeInspections = 0;

function sendJson(res, statusCode, body) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.end(JSON.stringify(body));
}

async function parseRequestBody(req) {
  if (req.body !== undefined && req.body !== null) {
    if (Buffer.isBuffer(req.body)) {
      const raw = req.body.toString('utf8').trim();
      const parsed = raw ? JSON.parse(raw) : {};
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        throw new Error('INVALID_JSON');
      }
      return parsed;
    }
    if (typeof req.body === 'string') {
      const raw = req.body.trim();
      const parsed = raw ? JSON.parse(raw) : {};
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        throw new Error('INVALID_JSON');
      }
      return parsed;
    }
    if (typeof req.body === 'object' && !Array.isArray(req.body)) {
      return req.body;
    }
    throw new Error('INVALID_JSON');
  }

  return new Promise((resolve, reject) => {
    const chunks = [];
    let totalBytes = 0;
    let settled = false;

    req.on('data', (chunk) => {
      if (settled) return;
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      totalBytes += buf.byteLength;
      if (totalBytes > MAX_BODY_BYTES) {
        settled = true;
        reject(new Error('PAYLOAD_TOO_LARGE'));
        return;
      }
      chunks.push(buf);
    });

    req.on('end', () => {
      if (settled) return;
      settled = true;
      try {
        const raw = Buffer.concat(chunks).toString('utf8').trim();
        if (!raw) {
          resolve({});
          return;
        }
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          reject(new Error('INVALID_JSON'));
          return;
        }
        resolve(parsed);
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });

    req.on('error', (err) => {
      if (settled) return;
      settled = true;
      reject(err);
    });
  });
}

function resolveClientKey(req) {
  const forwarded = req.headers?.['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim().length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'anonymous';
}

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.setHeader('Allow', 'POST, OPTIONS');
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    sendJson(res, 405, {
      ok: false,
      errorCode: 'METHOD_NOT_ALLOWED',
      errorMessage: 'Only POST requests are permitted.',
    });
    return;
  }

  const clientKey = resolveClientKey(req);
  const now = Date.now();
  const recent = (rateBuckets.get(clientKey) || []).filter(
    (ts) => now - ts < RATE_LIMIT_WINDOW_MS
  );
  if (recent.length >= RATE_LIMIT_MAX_REQUESTS || activeInspections >= MAX_CONCURRENT_INSPECTIONS) {
    rateBuckets.set(clientKey, recent);
    sendJson(res, 429, {
      ok: false,
      errorCode: 'RATE_LIMIT_EXCEEDED',
      errorMessage: 'Too many website inspection requests in a short window. Please wait a minute before retrying.',
    });
    return;
  }
  recent.push(now);
  rateBuckets.set(clientKey, recent);

  let body;
  try {
    body = await parseRequestBody(req);
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    sendJson(res, msg === 'PAYLOAD_TOO_LARGE' ? 413 : 400, {
      ok: false,
      errorCode: 'INVALID_REQUEST',
      errorMessage:
        msg === 'PAYLOAD_TOO_LARGE'
          ? 'Request payload exceeds maximum allowed size.'
          : 'Invalid JSON request body.',
    });
    return;
  }

  const targetUrl = typeof body.url === 'string' ? body.url.trim() : '';
  if (!targetUrl || targetUrl.length > 2048) {
    sendJson(res, 400, {
      ok: false,
      errorCode: 'INVALID_URL',
      errorMessage: 'A non-empty target URL (up to 2048 characters) is required.',
    });
    return;
  }

  activeInspections += 1;
  try {
    const extraction = await executeControlledWebsiteInspection(targetUrl);
    sendJson(res, 200, {
      ok:
        extraction.status === 'completed' ||
        extraction.status === 'partially_completed',
      extraction,
    });
  } catch {
    sendJson(res, 500, {
      ok: false,
      errorCode: 'RETRIEVAL_FAILED',
      errorMessage: 'Controlled website inspection service encountered an internal error.',
    });
  } finally {
    activeInspections = Math.max(0, activeInspections - 1);
  }
}
