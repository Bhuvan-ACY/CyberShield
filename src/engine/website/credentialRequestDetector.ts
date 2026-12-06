import {
  DetailedUrlAnalysis,
  ThreatIndicator,
  WebsiteInspectionExtraction,
} from '../types';

const OTP_INPUT_PATTERN = /\b(?:otp|one[\s-]?time[\s-]?password|verification[\s_-]?code|m[\s_-]?pin|mpin|atm[\s_-]?pin|upi[\s_-]?pin|cvv|cvc)\b/i;
const OTP_SOLICITATION_TEXT_PATTERN =
  /\b(?:enter|submit|provide|share|verify|confirm|input)\s+(?:your\s+|the\s+)?(?:\d+[\s-]?digit\s+)?(?:otp|one[\s-]?time[\s-]?password|verification\s+code|m[\s-]?pin|mpin|atm\s+pin|upi\s+pin|cvv|cvc)\b/i;
const SENSITIVE_KYC_INPUT_PATTERN =
  /\b(?:card[\s_-]?num|credit[\s_-]?card|debit[\s_-]?card|expiry|net[\s_-]?banking|aadhaar|pan[\s_-]?num|pan[\s_-]?card|account[\s_-]?num)\b/i;
const SENSITIVE_KYC_SOLICITATION_PATTERN =
  /\b(?:enter|submit|provide|share|verify|update)\s+(?:your\s+|the\s+)?(?:card\s+number|debit\s+card|credit\s+card|expiry\s+date|net[\s-]?banking\s+password|aadhaar\s+number|pan\s+card|account\s+number)\b/i;

/**
 * Context-aware credential & sensitive input detector.
 * Preserves Phase 8 rule: never assign high risk solely because a page contains a password field;
 * evaluate domain anomalies, transport security, brand mismatch, and sensitive OTP/banking prompts.
 */
export function detectWebsiteCredentialRequests(
  extraction: WebsiteInspectionExtraction,
  urlAnalysis?: DetailedUrlAnalysis
): ThreatIndicator[] {
  const indicators: ThreatIndicator[] = [];
  const hasPassword = extraction.passwordFieldCount > 0;
  const hasSensitiveInput = extraction.sensitiveFieldCount > 0;
  const hasForms = extraction.forms.length > 0;

  const visibleCombined = [
    extraction.metadata?.title || '',
    (extraction.content?.headings || []).join(' '),
    (extraction.content?.labels || []).join(' '),
    (extraction.content?.buttonTexts || []).join(' '),
    extraction.content?.mainVisibleText || '',
  ].join(' ');

  const allInputDescriptors = extraction.forms
    .flatMap((f) => f.inputs.map((i) => `${i.type} ${i.name || ''} ${i.label || ''}`))
    .join(' ');

  const asksForOtpOrPin =
    OTP_INPUT_PATTERN.test(allInputDescriptors) || OTP_SOLICITATION_TEXT_PATTERN.test(visibleCombined);
  const asksForBankingOrGovId =
    SENSITIVE_KYC_INPUT_PATTERN.test(allInputDescriptors) ||
    SENSITIVE_KYC_SOLICITATION_PATTERN.test(visibleCombined);

  if (!hasPassword && !hasSensitiveInput && !asksForOtpOrPin && !asksForBankingOrGovId) {
    return indicators;
  }

  const finalUrl = extraction.metadata?.finalUrl || extraction.normalizedUrl || '';
  const isUnencryptedHttp = finalUrl.toLowerCase().startsWith('http://');

  const hasDomainRiskSignals = Boolean(
    urlAnalysis &&
      (urlAnalysis.isIpAddress ||
        urlAnalysis.hasAuthSyntax ||
        urlAnalysis.suspiciousTld ||
        urlAnalysis.lookalikeDetected ||
        urlAnalysis.brandInPath ||
        urlAnalysis.hasPunycode ||
        urlAnalysis.isShortener)
  );

  const hasBrandMismatch = extraction.brandReferences.some((b) => !b.matchesHostname);
  const hasCrossOriginForm = extraction.forms.some(
    (f) => f.isCrossOriginAction && (f.hasPasswordField || f.hasPaymentOrSensitiveField)
  );

  // 1. Plaintext HTTP login collection is always unsafe even without brand spoofing
  if (isUnencryptedHttp && (hasPassword || hasSensitiveInput)) {
    indicators.push({
      ruleId: 'RULE_CONTENT_INSECURE_LOGIN',
      title: 'Unencrypted HTTP Credential / Sensitive Form Detected',
      category: 'phishing',
      weight: 25,
      severity: 'high',
      sourceLayer: 'website_content',
      location: 'HTML Forms & Transport Protocol',
      matchedEvidence: `${finalUrl} (${extraction.passwordFieldCount} password field(s))`,
      explanation:
        'This webpage collects passwords or sensitive details over plaintext HTTP instead of encrypted HTTPS. Any submitted credentials can be intercepted on the network.',
      whyItMatters:
        'Legitimate banking, government, and commercial login portals enforce HTTPS TLS encryption on authentication pages.',
      recommendation:
        'Never enter passwords, OTPs, or personal details on an unencrypted http:// login page.',
      confidence: 0.92,
    });
  }

  // 2. Context-dependent password/credential harvesting vs normal login form
  if (hasPassword || (hasForms && hasSensitiveInput)) {
    const hasHighRiskContext = hasDomainRiskSignals || hasBrandMismatch || hasCrossOriginForm;

    if (hasHighRiskContext) {
      indicators.push({
        ruleId: 'RULE_CONTENT_CREDENTIAL_HARVEST',
        title: 'Credential Input Form Combined with Suspicious Context Indicators',
        category: 'phishing',
        weight: 30,
        severity: 'high',
        sourceLayer: 'website_content',
        dedupeGroup: 'content_credential_harvest',
        location: 'HTML Form Inputs',
        matchedEvidence: `Forms: ${extraction.forms.length}, Password fields: ${extraction.passwordFieldCount}, Domain: ${extraction.domain}`,
        explanation:
          'The page presents a credential input form alongside suspicious domain characteristics, third-party form submission, or brand mismatches.',
        whyItMatters:
          'A login form alone does not make a site malicious, but password collection combined with deceptive domain or identity signals is the signature mechanism of credential phishing.',
        recommendation:
          'Do not submit usernames or passwords here. Open a new tab and navigate directly to the service’s independently verified domain.',
        confidence: 0.88,
      });
    } else if (!isUnencryptedHttp) {
      // Standard HTTPS login page with zero suspicious URL or mismatch cues -> Informational only (0 pts!)
      indicators.push({
        ruleId: 'INFO_CONTENT_LOGIN_FORM',
        title: 'Standard Login Form Detected (Context Appears Normal)',
        category: 'general',
        weight: 0,
        severity: 'informational',
        sourceLayer: 'website_content',
        location: 'HTML Forms',
        matchedEvidence: `${extraction.passwordFieldCount} password input(s) over HTTPS`,
        explanation:
          'This page contains a standard password authentication form over HTTPS without accompanying domain lookalike, cross-origin form submission, or coercive threat markers.',
        whyItMatters:
          'Legitimate login pages request passwords. CyberShield avoids inflating risk scores solely for standard authentication controls.',
        recommendation:
          'Confirm you personally recognize this exact domain before entering account credentials.',
        confidence: 0.9,
      });
    }
  }

  // 3. OTP / PIN / Banking Card harvesting context check
  if (asksForOtpOrPin || asksForBankingOrGovId) {
    const matchedFields = extraction.forms
      .flatMap((f) => f.inputs)
      .filter((i) => i.isSensitive && i.type !== 'password')
      .map((i) => i.label || i.name || i.type)
      .slice(0, 4);

    const evidenceSnippet =
      matchedFields.length > 0
        ? `Sensitive fields: ${matchedFields.join(', ')}`
        : visibleCombined.match(OTP_SOLICITATION_TEXT_PATTERN)?.[0] ||
          visibleCombined.match(SENSITIVE_KYC_SOLICITATION_PATTERN)?.[0] ||
          'OTP / sensitive financial credential prompt';

    // Stronger signal when non-official domain or paired with suspicious domain/brand cues
    const isStrongHarvest = hasDomainRiskSignals || hasBrandMismatch || hasCrossOriginForm || !extraction.brandReferences.every((b) => b.matchesHostname);
    if (isStrongHarvest || asksForOtpOrPin || asksForBankingOrGovId) {
      const weight = hasDomainRiskSignals || hasBrandMismatch || hasCrossOriginForm ? 35 : 20;
      const severity = weight >= 35 ? 'critical' : 'moderate';
      indicators.push({
        ruleId: 'RULE_CONTENT_SENSITIVE_COLLECTOR',
        title: 'OTP, PIN, or Financial/Identity Credential Collection Detected',
        category: 'phishing',
        weight,
        severity,
        sourceLayer: 'website_content',
        dedupeGroup: asksForOtpOrPin ? 'phish_otp_harvest' : 'payment_card_harvest',
        location: matchedFields.length > 0 ? 'HTML Form Inputs' : 'Visible Page Text',
        matchedEvidence: evidenceSnippet,
        explanation:
          'The page requests high-sensitivity verification secrets such as OTPs, CVVs, ATM/UPI PINs, card details, or Aadhaar/PAN credentials.',
        whyItMatters:
          'Attackers harvest one-time passwords and card PINs in real time to bypass two-factor authentication and drain accounts.',
        recommendation:
          'Never submit OTPs, PINs, or CVV numbers on unverified web pages. Verify financial portals using official banking apps.',
        confidence: weight >= 35 ? 0.9 : 0.7,
      });
    }
  }

  return indicators;
}
