import { ThreatIndicator, WebsiteInspectionExtraction } from '../types';
import { analyzeUrlStructure } from '../rules/url';

/**
 * Passively inspects extracted anchor links from the retrieved HTML snapshot
 * without ever following or fetching those links.
 */
export function analyzeExtractedExternalLinks(
  extraction: WebsiteInspectionExtraction
): ThreatIndicator[] {
  const indicators: ThreatIndicator[] = [];
  if (extraction.links.length === 0) return indicators;

  const executableAnchors = extraction.links.filter((l) =>
    /^(?:javascript|data|vbscript):/i.test(l.href)
  );
  if (executableAnchors.length > 0) {
    indicators.push({
      ruleId: 'RULE_CONTENT_UNSAFE_LINK_SCHEME',
      title: 'Inline Executable URI Scheme in Page Links',
      category: 'url',
      weight: 15,
      severity: 'moderate',
      sourceLayer: 'website_content',
      location: 'Extracted Page Links',
      matchedEvidence: executableAnchors[0].href.slice(0, 100),
      explanation: `Found ${executableAnchors.length} anchor link(s) containing javascript: or data: URIs instead of standard navigation paths.`,
      whyItMatters: 'Inline executable link schemes can trigger obfuscated browser payloads or unexpected redirects.',
      recommendation: 'Avoid clicking interactive links with obfuscated inline script URIs on untrusted pages.',
      confidence: 0.78,
    });
  }

  const highRiskExternalLinks = extraction.links.filter(
    (l) =>
      l.isExternal &&
      l.resolvedUrl &&
      l.suspiciousFlags.some(
        (flag) =>
          flag.includes('Raw IP') ||
          flag.includes('Lookalike') ||
          flag.includes('Embedded "@"') ||
          flag.includes('High-risk TLD') ||
          flag.includes('Redirect query')
      )
  );

  // Inspect deeply via passive URL structure check for strong evidence
  const mismatchLinks: string[] = [];
  for (const ext of highRiskExternalLinks) {
    if (!ext.resolvedUrl) continue;
    const struct = analyzeUrlStructure(ext.resolvedUrl);
    if (
      struct.isIpAddress ||
      struct.hasAuthSyntax ||
      struct.lookalikeDetected ||
      struct.suspiciousTld ||
      (struct.redirectParams && struct.redirectParams.length > 0)
    ) {
      mismatchLinks.push(`${ext.resolvedUrl.slice(0, 80)} (${ext.suspiciousFlags.join(', ')})`);
    }
  }

  if (mismatchLinks.length > 0) {
    const isCriticalLinkPattern = highRiskExternalLinks.some((l) =>
      l.suspiciousFlags.some((f) => f.includes('Raw IP') || f.includes('Lookalike') || f.includes('Embedded "@"'))
    );
    indicators.push({
      ruleId: 'RULE_CONTENT_SUSPICIOUS_EXTERNAL_LINKS',
      title: `Suspicious Outbound External Link Targets (${mismatchLinks.length} Flagged)`,
      category: 'url',
      weight: isCriticalLinkPattern ? 25 : 15,
      severity: isCriticalLinkPattern ? 'high' : 'moderate',
      sourceLayer: 'website_content',
      location: 'Outbound External Links',
      matchedEvidence: mismatchLinks.slice(0, 3).join(' | '),
      explanation:
        'Extracted links on the webpage point to external destinations with high-risk URL anomalies (raw IP hosts, lookalike domains, "@" credential syntax, redirect parameters, or high-abuse TLDs).',
      whyItMatters:
        'Phishing landing pages and scam portals often route "Continue" or "Verify" buttons to secondary disposable domains.',
      recommendation:
        'Do not click outbound call-to-action links pointing to unrelated suspicious domains.',
      confidence: isCriticalLinkPattern ? 0.88 : 0.75,
    });
  }

  return indicators;
}
