import { ThreatIndicator } from '../types';

export interface ContextEvaluationResult {
  indicators: ThreatIndicator[];
  contextMultiplier: number;
  isEducationalOrAdvisory: boolean;
  hasCompoundRisk: boolean;
  contextAdjustments: string[];
}

const ADVISORY_REGEX =
  /\b(?:beware\s+of|scam\s+alert|fraud\s+alert|caution:|advisory:|warning:|do\s+not\s+fall\s+for|fake\s+messages?\s+are|public\s+service\s+announcement|cyber\s+awareness|security\s+tip|safety\s+guideline)\b/i;

/**
 * Contextual evaluation:
 * - Detects advisory/educational phrasing and applies 0.4 attenuation
 * - Detects compounding multi-threat markers and applies compounding multiplier (1.15x - 1.2x)
 * - Documents all contextual adjustments transparently
 */
export function evaluateContext(
  text: string,
  deduplicatedIndicators: ThreatIndicator[]
): ContextEvaluationResult {
  let contextMultiplier = 1.0;
  let isEducational = false;
  let hasCompoundRisk = false;
  const contextAdjustments: string[] = [];

  const modifiedIndicators = [...deduplicatedIndicators];

  // 1. Check for Educational / Warning Context
  if (text && ADVISORY_REGEX.test(text)) {
    isEducational = true;
    contextMultiplier = 0.4;
    contextAdjustments.push(
      'Educational / Security Advisory Attenuation (-60% score reduction): Content appears to discuss or warn against scams rather than execute fraud.'
    );

    modifiedIndicators.unshift({
      ruleId: 'INFO_EDUCATIONAL_CONTEXT',
      title: 'Educational or Scam Advisory Context Detected',
      category: 'general',
      weight: 0,
      severity: 'informational',
      matchedEvidence: text.match(ADVISORY_REGEX)?.[0] || 'Advisory keywords',
      explanation:
        'The text appears to discuss, warn against, or educate regarding a scam rather than execute one. The risk score has been adjusted accordingly.',
      recommendation:
        'Review the findings to ensure this text is truly an educational advisory and not a scam impersonating an advisory.',
    });
  } else {
    // 2. Compound Risk Evaluation
    const categories = new Set(deduplicatedIndicators.map((ind) => ind.category));
    const ruleIds = new Set(deduplicatedIndicators.map((ind) => ind.ruleId));

    const isDigitalArrestCompound =
      ruleIds.has('RULE_ARREST_AGENCY') &&
      (ruleIds.has('RULE_ARREST_COERCION') ||
        ruleIds.has('RULE_ARREST_ISOLATION') ||
        ruleIds.has('RULE_ARREST_EXTORTION'));

    const isPhishUrlCompound =
      categories.has('phishing') && categories.has('url');

    const isAdvanceFeeCompound =
      ruleIds.has('RULE_FIN_ADVANCE_FEE') &&
      (ruleIds.has('RULE_PHISH_URGENCY') || ruleIds.has('RULE_FIN_URGENT_TRANSFER'));

    if (isDigitalArrestCompound) {
      hasCompoundRisk = true;
      contextMultiplier = 1.2;
      contextAdjustments.push(
        'Compound Extortion Risk (+20% severity amplification): Impersonation of legal authorities combined with coercive arrest threats or secrecy demands.'
      );
    } else if (isPhishUrlCompound) {
      hasCompoundRisk = true;
      contextMultiplier = 1.15;
      contextAdjustments.push(
        'Compound Phishing Vector (+15% severity amplification): Deceptive social engineering lure directly paired with an unverified external destination.'
      );
    } else if (isAdvanceFeeCompound) {
      hasCompoundRisk = true;
      contextMultiplier = 1.15;
      contextAdjustments.push(
        'Compound Financial Fraud Vector (+15% severity amplification): Advance fee demand reinforced by artificial urgency.'
      );
    }
  }

  return {
    indicators: modifiedIndicators,
    contextMultiplier,
    isEducationalOrAdvisory: isEducational,
    hasCompoundRisk,
    contextAdjustments,
  };
}
