import { ThreatIndicator, WebsiteInspectionExtraction } from '../types';
import { normalizeText } from '../preprocessor/normalizer';
import { evaluatePhishingRules } from '../rules/phishing';
import { evaluateDigitalArrestRules } from '../rules/digital-arrest';
import { evaluateFinancialFraudRules } from '../rules/financial-fraud';

const CONTENT_RULE_ID_MAP: Record<string, string> = {
  RULE_PHISH_OTP: 'RULE_CONTENT_PHISH_OTP',
  RULE_PHISH_SUSP_LINK_REQUEST: 'RULE_CONTENT_PHISH_LINK_REQUEST',
  RULE_PHISH_URGENCY: 'RULE_CONTENT_PHISH_URGENCY',
  RULE_PHISH_KYC: 'RULE_CONTENT_PHISH_KYC',
  RULE_PHISH_FINANCIAL: 'RULE_CONTENT_PHISH_FINANCIAL',
  RULE_ARREST_AGENCY: 'RULE_CONTENT_ARREST_AGENCY',
  RULE_ARREST_COERCION: 'RULE_CONTENT_ARREST_COERCION',
  RULE_ARREST_ISOLATION: 'RULE_CONTENT_ARREST_ISOLATION',
  RULE_ARREST_EXTORTION: 'RULE_CONTENT_ARREST_EXTORTION',
  RULE_FIN_ADVANCE_FEE: 'RULE_CONTENT_FIN_ADVANCE_FEE',
  RULE_FIN_INVESTMENT_LURE: 'RULE_CONTENT_FIN_INVESTMENT_LURE',
  RULE_FIN_URGENT_TRANSFER: 'RULE_CONTENT_FIN_URGENT_TRANSFER',
  RULE_FIN_UNSOLICITED_CREDENTIALS: 'RULE_CONTENT_FIN_UNSOLICITED_CREDENTIALS',
};

const CONTENT_DEDUPE_GROUP_MAP: Record<string, string> = {
  RULE_PHISH_OTP: 'phish_otp_harvest',
  RULE_FIN_UNSOLICITED_CREDENTIALS: 'payment_card_harvest',
};

function findMatchedLocation(
  evidence: string,
  segments: Array<{ label: string; text: string }>
): string {
  const needle = evidence.toLowerCase();
  for (const seg of segments) {
    if (seg.text && seg.text.toLowerCase().includes(needle)) {
      return seg.label;
    }
  }
  return 'Extracted Webpage Text';
}

/**
 * Reuses CyberShield's existing phishing, digital arrest, and financial fraud
 * rule engines against safely extracted static webpage metadata and visible copy.
 */
export function detectWebsitePhishingAndExtortionContent(
  extraction: WebsiteInspectionExtraction
): ThreatIndicator[] {
  const titleText = extraction.metadata?.title || '';
  const metaDesc = extraction.metadata?.metaDescription || '';
  const headingsText = (extraction.content?.headings || []).join(' | ');
  const buttonsText = (extraction.content?.buttonTexts || []).join(' | ');
  const labelsText = (extraction.content?.labels || []).join(' | ');
  const bodyText = extraction.content?.mainVisibleText || '';

  const segments = [
    { label: 'Page Title', text: titleText },
    { label: 'Meta Description', text: metaDesc },
    { label: 'Headings', text: headingsText },
    { label: 'Form Labels & Buttons', text: `${labelsText} ${buttonsText}` },
    { label: 'Visible Page Body', text: bodyText },
  ];

  // Combine once so repeated phrases across headings/body evaluate cleanly without score inflation
  const combinedRaw = [titleText, metaDesc, headingsText, buttonsText, labelsText, bodyText]
    .filter(Boolean)
    .join('\n');

  if (!combinedRaw.trim()) {
    return [];
  }

  const normalized = normalizeText(combinedRaw).normalizedText;

  const rawIndicators: ThreatIndicator[] = [
    ...evaluatePhishingRules(normalized),
    ...evaluateDigitalArrestRules(normalized),
    ...evaluateFinancialFraudRules(normalized),
  ];

  return rawIndicators
    .filter((ind) => ind.severity !== 'informational' && ind.weight > 0)
    .map((ind) => ({
      ...ind,
      ruleId: CONTENT_RULE_ID_MAP[ind.ruleId] || `RULE_CONTENT_${ind.ruleId}`,
      sourceLayer: 'website_content',
      location: findMatchedLocation(ind.matchedEvidence, segments),
      dedupeGroup: CONTENT_DEDUPE_GROUP_MAP[ind.ruleId],
      whyItMatters:
        ind.category === 'digital_arrest'
          ? 'Fraudulent websites impersonating Indian police/CBI or demanding escrow transfers are active digital-arrest extortion portals.'
          : ind.category === 'financial_fraud'
          ? 'Webpages demanding upfront fees, risky crypto/task payouts, or PINs aim to induce irreversible payments.'
          : 'Deceptive webpage urgency and credential solicitation strongly indicate an active phishing lure.',
    }));
}
