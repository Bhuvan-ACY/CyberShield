import { ThreatIndicator, WebsiteInspectionExtraction } from '../types';

const AUTH_OR_URGENT_PAGE_CONTEXT =
  /\b(?:sign\s*in|log\s*in|login|verify|kyc|update\s+account|password|otp|suspended|blocked|refund|claim|payment|netbanking)\b/i;

const ADVISORY_DISCLAIMER_CONTEXT =
  /\b(?:beware\s+of|scam\s+alert|phishing\s+example|news|journal|wikipedia|documentation|unofficial\s+fan|not\s+affiliated)\b/i;

/**
 * Evaluates extracted brand references against the retrieved final domain.
 * Prevents naive false positives from casual brand mentions unless identity impersonation
 * signals (title/OG/H1 claim or credential/KYC/payment collection) are present.
 */
export function detectWebsiteBrandImpersonation(
  extraction: WebsiteInspectionExtraction
): ThreatIndicator[] {
  const indicators: ThreatIndicator[] = [];
  const mismatchedRefs = extraction.brandReferences.filter((ref) => !ref.matchesHostname);

  if (mismatchedRefs.length === 0) {
    return indicators;
  }

  const titleAndHeadings = [
    extraction.metadata?.title || '',
    extraction.metadata?.openGraph.title || '',
    extraction.metadata?.openGraph.siteName || '',
    ...(extraction.content?.headings || []),
  ].join(' ');

  const fullCopy = `${titleAndHeadings} ${extraction.content?.mainVisibleText || ''}`;
  const isAdvisoryOrArticle = ADVISORY_DISCLAIMER_CONTEXT.test(fullCopy);
  const hasCredentialOrUrgentWorkflow =
    extraction.passwordFieldCount > 0 ||
    extraction.sensitiveFieldCount > 0 ||
    AUTH_OR_URGENT_PAGE_CONTEXT.test(titleAndHeadings) ||
    AUTH_OR_URGENT_PAGE_CONTEXT.test((extraction.content?.buttonTexts || []).join(' '));

  // Group mismatched brand refs by normalized brand
  const byBrand = new Map<string, typeof mismatchedRefs>();
  for (const ref of mismatchedRefs) {
    const key = ref.officialDomain;
    const list = byBrand.get(key) || [];
    list.push(ref);
    byBrand.set(key, list);
  }

  for (const [officialDomain, refs] of byBrand.entries()) {
    const primary = refs[0];
    const hasHeaderIdentityClaim = refs.some(
      (r) => r.source === 'title' || r.source === 'open_graph' || titleAndHeadings.toLowerCase().includes(r.matchedText.toLowerCase())
    );

    const shortBrandKey = officialDomain.split('.')[0];

    if ((hasHeaderIdentityClaim || hasCredentialOrUrgentWorkflow) && !isAdvisoryOrArticle) {
      const strongCombo = hasHeaderIdentityClaim && hasCredentialOrUrgentWorkflow;
      indicators.push({
        ruleId: `RULE_CONTENT_BRAND_MISMATCH_${shortBrandKey.toUpperCase()}`,
        title: `Misleading Brand Identity (${primary.brand} on ${extraction.domain})`,
        category: 'impersonation',
        weight: strongCombo ? 35 : 25,
        severity: strongCombo ? 'high' : 'moderate',
        sourceLayer: 'website_content',
        dedupeGroup: `brand_spoof_${shortBrandKey}`,
        location: hasHeaderIdentityClaim ? 'Page Title / Open Graph Metadata' : 'Visible Page Identity',
        matchedEvidence: `"${primary.matchedText}" hosted on "${extraction.domain}" (official: ${officialDomain})`,
        explanation:
          `The webpage prominently presents "${primary.brand}" identity or verification branding while hosted on "${extraction.domain}" instead of the official domain "${officialDomain}".`,
        whyItMatters:
          'Phishing portals replicate trusted bank, e-commerce, and government branding on unrelated domains to trick users into entering credentials.',
        recommendation:
          `Do not authenticate or share information on this site. Open "${officialDomain}" manually in a clean browser tab.`,
        confidence: strongCombo ? 0.9 : 0.72,
      });
    } else {
      // Informational brand mention only (zero penalty)
      indicators.push({
        ruleId: `INFO_CONTENT_BRAND_MENTION_${shortBrandKey.toUpperCase()}`,
        title: `Third-Party Reference to ${primary.brand} (Informational)`,
        category: 'general',
        weight: 0,
        severity: 'informational',
        sourceLayer: 'website_content',
        location: primary.source === 'meta' ? 'Meta Description' : 'Visible Page Body',
        matchedEvidence: `"${primary.matchedText}" mentioned on "${extraction.domain}"`,
        explanation:
          `The page references "${primary.brand}" on third-party host "${extraction.domain}" without an apparent login or impersonated portal header.`,
        whyItMatters:
          'Articles, directories, and advisories legitimately mention organizations by name. A keyword mention alone does not establish impersonation.',
        recommendation:
          `Treat references cautiously and visit "${officialDomain}" directly if you intend to access official account services.`,
        confidence: 0.65,
      });
    }
  }

  return indicators;
}
