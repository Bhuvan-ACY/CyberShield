import { ThreatIndicator, WebsiteInspectionExtraction } from '../types';
import { analyzeUrlStructure } from '../rules/url';

/**
 * Inspects HTML <form> metadata for suspicious submission targets without ever submitting forms.
 */
export function detectSuspiciousWebsiteForms(
  extraction: WebsiteInspectionExtraction
): ThreatIndicator[] {
  const indicators: ThreatIndicator[] = [];
  if (extraction.forms.length === 0) return indicators;

  const finalHref = extraction.metadata?.finalUrl || extraction.normalizedUrl || '';
  const pageIsHttps = finalHref.toLowerCase().startsWith('https://');

  for (const form of extraction.forms) {
    if (!form.action) continue;
    const actionTrimmed = form.action.trim();

    if (/^(?:javascript|data|vbscript):/i.test(actionTrimmed)) {
      indicators.push({
        ruleId: 'RULE_CONTENT_SCRIPT_FORM_ACTION',
        title: 'Executable Script Form Action Detected',
        category: 'phishing',
        weight: 25,
        severity: 'high',
        sourceLayer: 'website_content',
        location: 'HTML Form Action',
        matchedEvidence: actionTrimmed.slice(0, 100),
        explanation:
          'An HTML form routes submission through an inline script/data URI rather than a standard same-origin endpoint.',
        whyItMatters:
          'Inline script actions are often used by client-side phishing kits to obfuscate where stolen form data is exfiltrated.',
        recommendation: 'Avoid entering information into forms using inline script actions.',
        confidence: 0.82,
      });
      continue;
    }

    if (form.isCrossOriginAction && (form.hasPasswordField || form.hasPaymentOrSensitiveField)) {
      const actionStruct = form.resolvedActionDomain
        ? analyzeUrlStructure(form.action)
        : undefined;
      indicators.push({
        ruleId: 'RULE_CONTENT_CROSS_ORIGIN_FORM',
        title: `Sensitive Form Submits Cross-Origin to "${form.resolvedActionDomain || 'External Host'}"`,
        category: 'phishing',
        weight: 35,
        severity: 'critical',
        sourceLayer: 'website_content',
        location: 'HTML Form Action',
        matchedEvidence: `${form.method} -> ${form.action.slice(0, 120)}`,
        explanation:
          `A form collecting password or financial/OTP inputs sends data to an external domain ("${form.resolvedActionDomain}") different from "${extraction.domain}".`,
        whyItMatters:
          'Cloned phishing pages commonly leave static branding intact while redirecting form submissions to an attacker-controlled collector server.',
        recommendation:
          'Do not submit credentials on pages that post sensitive data to unrelated third-party domains.',
        confidence: actionStruct?.suspiciousTld || actionStruct?.isIpAddress ? 0.96 : 0.88,
      });
    } else if (pageIsHttps && /^http:\/\//i.test(actionTrimmed) && (form.hasPasswordField || form.hasPaymentOrSensitiveField)) {
      indicators.push({
        ruleId: 'RULE_CONTENT_MIXED_HTTP_FORM',
        title: 'HTTPS Page Submits Sensitive Form Over Plaintext HTTP',
        category: 'phishing',
        weight: 25,
        severity: 'high',
        sourceLayer: 'website_content',
        location: 'HTML Form Action',
        matchedEvidence: `${form.method} -> ${form.action.slice(0, 120)}`,
        explanation:
          'Although the page itself loaded over HTTPS, its form action targets an unencrypted http:// endpoint.',
        whyItMatters:
          'Downgrading credential submissions to plaintext HTTP exposes sensitive passwords and payment fields to interception.',
        recommendation: 'Do not submit sensitive information through forms targeting http:// endpoints.',
        confidence: 0.9,
      });
    }
  }

  return indicators;
}
