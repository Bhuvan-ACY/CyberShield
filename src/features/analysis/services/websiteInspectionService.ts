import { supabase } from '@/lib/supabase';
import {
  CombinedUrlAssessmentResult,
  WebsiteInspectionErrorCode,
  WebsiteInspectionExtraction,
} from '@/engine/types';
import { validateUrlForInspection } from '@/engine/website/security';

interface EdgeInspectResponseShape {
  ok?: boolean;
  extraction?: WebsiteInspectionExtraction;
  errorCode?: WebsiteInspectionErrorCode;
  errorMessage?: string;
}

function buildErrorExtraction(
  rawUrl: string,
  status: 'failed' | 'blocked_by_policy',
  errorCode: WebsiteInspectionErrorCode,
  errorMessage: string
): WebsiteInspectionExtraction {
  return {
    submittedUrl: rawUrl,
    normalizedUrl: rawUrl,
    domain: '',
    status,
    forms: [],
    passwordFieldCount: 0,
    sensitiveFieldCount: 0,
    links: [],
    externalLinkCount: 0,
    brandReferences: [],
    errorCode,
    errorMessage,
  };
}

/**
 * Explicitly invokes the controlled Supabase Edge Function `inspect-website-content`.
 * Never fetches user URLs directly from the browser.
 * Pre-validates local URL & SSRF constraints before dispatching to Edge Function.
 */
export async function inspectWebsiteViaEdge(
  rawUrl: string
): Promise<WebsiteInspectionExtraction> {
  const preCheck = validateUrlForInspection(rawUrl);
  if (!preCheck.valid || !preCheck.normalizedUrl) {
    const rejectedByPolicy =
      preCheck.errorCode === 'INVALID_URL' ||
      preCheck.errorCode === 'RESTRICTED_DESTINATION' ||
      preCheck.errorCode === 'UNSUPPORTED_PROTOCOL' ||
      preCheck.errorCode === 'UNSUPPORTED_PORT';

    const actionableMessage =
      preCheck.errorCode === 'INVALID_URL' &&
      (preCheck.errorMessage?.includes('@ syntax') ||
        preCheck.errorMessage?.includes('Embedded credentials'))
        ? 'The inspection service rejected this URL. Check that it has a hostname and no embedded username or password.'
        : preCheck.errorMessage || 'The inspection service rejected this URL. Check that it is a valid public HTTP or HTTPS address.';

    return buildErrorExtraction(
      rawUrl,
      rejectedByPolicy ? 'blocked_by_policy' : 'failed',
      preCheck.errorCode || 'INVALID_URL',
      actionableMessage
    );
  }

  if (!supabase) {
    return buildErrorExtraction(
      rawUrl,
      'failed',
      'EDGE_FUNCTION_UNAVAILABLE',
      'Supabase client is not configured in this environment. Passive URL structure analysis remains available.'
    );
  }

  try {
    const { data, error } = await supabase.functions.invoke<EdgeInspectResponseShape>(
      'inspect-website-content',
      {
        body: { url: preCheck.normalizedUrl },
      }
    );

    if (error) {
      const msg = (error.message || '').toLowerCase();
      if (msg.includes('401') || msg.includes('unauthorized') || msg.includes('jwt')) {
        return buildErrorExtraction(
          rawUrl,
          'failed',
          'AUTH_REQUIRED',
          'Authentication session required or expired for website retrieval. Passive URL analysis remains available.'
        );
      }
      if (msg.includes('429') || msg.includes('rate limit')) {
        return buildErrorExtraction(
          rawUrl,
          'blocked_by_policy',
          'RATE_LIMIT_EXCEEDED',
          'Too many website inspection requests in a short window. Please wait a minute before retrying.'
        );
      }
      return buildErrorExtraction(
        rawUrl,
        'failed',
        'EDGE_FUNCTION_UNAVAILABLE',
        'Controlled website inspection service is currently unavailable or unreachable. Passive URL structure analysis has still completed cleanly.'
      );
    }

    if (data && data.extraction) {
      return data.extraction;
    }

    if (data && data.errorMessage) {
      return buildErrorExtraction(
        rawUrl,
        data.errorCode === 'RATE_LIMIT_EXCEEDED' ? 'blocked_by_policy' : 'failed',
        data.errorCode || 'RETRIEVAL_FAILED',
        data.errorMessage
      );
    }

    return buildErrorExtraction(
      rawUrl,
      'failed',
      'RETRIEVAL_FAILED',
      'Unexpected empty response from controlled website inspection service.'
    );
  } catch {
    return buildErrorExtraction(
      rawUrl,
      'failed',
      'EDGE_FUNCTION_UNAVAILABLE',
      'Unable to reach controlled website inspection service. Passive URL structure analysis remains unaffected.'
    );
  }
}

/**
 * Optionally persists an anonymized/summary record of an authenticated website inspection
 * into `url_inspection_logs` under strict RLS. Never writes raw HTML bodies, cookies, or secrets.
 */
export async function persistUrlInspectionSummary(
  assessment: CombinedUrlAssessmentResult
): Promise<boolean> {
  if (!supabase) return false;

  try {
    const { data: userData } = await supabase.auth.getUser();
    const userId = userData?.user?.id;
    if (!userId) return false;

    const urlInfo = assessment.urlAnalysisResult.urlAnalyses[0];
    const extraction = assessment.websiteContentResult.extraction;
    const submittedUrl = urlInfo?.rawUrl || '';
    const normalizedUrl = extraction?.normalizedUrl || urlInfo?.normalizedUrl || submittedUrl;
    const domain = extraction?.domain || urlInfo?.parsedHostname || 'unknown';

    if (!submittedUrl) return false;

    const findingsSummary = assessment.combinedResult.findings.slice(0, 20).map((f) => ({
      ruleId: f.ruleId,
      title: f.title,
      severity: f.severity,
      sourceLayer: f.sourceLayer || 'url_structure',
    }));

    const summarySnippet = extraction?.content?.mainVisibleText
      ? extraction.content.mainVisibleText.slice(0, 500)
      : null;

    const { error } = await supabase.from('url_inspection_logs').insert([
      {
        user_id: userId,
        submitted_url: submittedUrl.slice(0, 2048),
        normalized_url: normalizedUrl.slice(0, 2048),
        domain: domain.slice(0, 255),
        inspection_status: assessment.websiteContentResult.status,
        http_status: extraction?.metadata?.httpStatus ?? null,
        content_type: extraction?.metadata?.contentType?.slice(0, 120) ?? null,
        page_title: extraction?.metadata?.title?.slice(0, 300) ?? null,
        content_summary: summarySnippet,
        url_structure_score: assessment.urlAnalysisResult.score,
        website_content_score: assessment.websiteContentResult.contentScore,
        combined_score: assessment.combinedResult.score,
        risk_tier: assessment.combinedResult.tier,
        findings_summary: findingsSummary,
      },
    ]);

    return !error;
  } catch {
    return false;
  }
}
