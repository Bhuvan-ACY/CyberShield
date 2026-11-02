import { ThreatIndicator, RiskTier, ScoreBreakdown, ScoreContributingFactor } from '../types';

export interface ScoreCalculationResult {
  score: number;
  tier: RiskTier;
  headline: string;
  summary: string;
  isInconclusive: boolean;
  scoreBreakdown: ScoreBreakdown;
}

/**
 * Calculates normalized 0-100 risk score, transparent mathematical breakdown, and qualitative classification tier.
 */
export function calculateRiskScore(
  indicators: ThreatIndicator[],
  contextMultiplier: number,
  wordCount: number,
  deduplicationSavings: number = 0,
  contextAdjustments: string[] = []
): ScoreCalculationResult {
  // Check if only informational indicators are present (e.g. benign OTP or benign transaction alert)
  const nonInfoIndicators = indicators.filter((ind) => ind.severity !== 'informational' && ind.weight > 0);

  // If no indicators and word count is very small, flag as inconclusive
  if (nonInfoIndicators.length === 0 && wordCount < 3 && indicators.length === 0) {
    const emptyBreakdown: ScoreBreakdown = {
      baseScore: 0,
      deduplicationSavings: 0,
      contextMultiplier: 1.0,
      contextAdjustments: ['Insufficient input length (< 3 words) with no heuristic matches.'],
      finalScore: 0,
      contributingFactors: [],
    };

    return {
      score: 0,
      tier: 'low',
      headline: 'Inconclusive Assessment',
      summary:
        'The submitted content contains insufficient text or context for deterministic heuristic evaluation. Please provide a more complete message, URL, or details.',
      isInconclusive: true,
      scoreBreakdown: emptyBreakdown,
    };
  }

  // If only benign informational indicators or no threats triggered
  if (nonInfoIndicators.length === 0) {
    const hasInformational = indicators.length > 0;
    const infoFactors: ScoreContributingFactor[] = indicators.map((ind) => ({
      ruleId: ind.ruleId,
      title: ind.title,
      severity: ind.severity,
      basePoints: 0,
      adjustedPoints: 0,
      rationale: ind.explanation,
    }));

    const benignBreakdown: ScoreBreakdown = {
      baseScore: 0,
      deduplicationSavings,
      contextMultiplier,
      contextAdjustments: hasInformational
        ? ['Informational / verified legitimate notification pattern detected. Zero risk assigned.']
        : contextAdjustments,
      finalScore: 0,
      contributingFactors: infoFactors,
    };

    return {
      score: 0,
      tier: 'low',
      headline: hasInformational
        ? indicators[0].title
        : 'No Immediate Threat Indicators Detected',
      summary: hasInformational
        ? indicators[0].explanation
        : 'Our heuristic rules did not identify known credential theft patterns, digital arrest markers, deceptive URLs, or high-hazard permissions in this submission.',
      isInconclusive: false,
      scoreBreakdown: benignBreakdown,
    };
  }

  // Sum of individual non-informational rule weights
  const baseScore = nonInfoIndicators.reduce((acc, ind) => acc + ind.weight, 0);

  // Apply context multiplier and clamp strictly to [0, 100]
  const calculatedScore = Math.min(100, Math.max(0, Math.round(baseScore * contextMultiplier)));

  // Generate contributing factors breakdown
  const contributingFactors: ScoreContributingFactor[] = indicators.map((ind) => {
    const isInfo = ind.severity === 'informational' || ind.weight === 0;
    const adjustedPoints = isInfo ? 0 : Math.round(ind.weight * contextMultiplier);

    return {
      ruleId: ind.ruleId,
      title: ind.title,
      severity: ind.severity,
      basePoints: ind.weight,
      adjustedPoints,
      rationale: ind.explanation,
    };
  });

  const scoreBreakdown: ScoreBreakdown = {
    baseScore,
    deduplicationSavings,
    contextMultiplier,
    contextAdjustments,
    finalScore: calculatedScore,
    contributingFactors,
  };

  let tier: RiskTier = 'low';
  let headline = '';
  let summary = '';

  if (calculatedScore >= 75) {
    tier = 'very_high';
    headline = 'Severe Threat Warning (Imminent Deception / Extortion)';
    summary =
      'High-confidence indicators of malicious extortion, digital arrest, or severe credential theft detected. Extreme caution required.';
  } else if (calculatedScore >= 50) {
    tier = 'high';
    headline = 'High Probability Scam / Threat Detected';
    summary =
      'Multiple strong indicators of deception, urgent lures, or suspicious links identified. Do not comply with requested actions.';
  } else if (calculatedScore >= 25) {
    tier = 'moderate';
    headline = 'Moderate Risk — Suspicious Elements Present';
    summary =
      'Some suspicious patterns or non-standard structures were identified. Verify independently through official channels.';
  } else {
    tier = 'low';
    headline = 'Low Threat Probability';
    summary =
      'Only minimal or non-critical indicators were identified. Always exercise standard cybersecurity hygiene.';
  }

  return {
    score: calculatedScore,
    tier,
    headline,
    summary,
    isInconclusive: false,
    scoreBreakdown,
  };
}
