import {
  CombinedUrlAssessmentResult,
  DetailedUrlAnalysis,
  ScoreBreakdown,
  SeverityLevel,
  ThreatAssessmentResult,
  ThreatCategory,
  ThreatIndicator,
  WebsiteContentAnalysisResult,
  WebsiteInspectionExtraction,
  WebsiteInspectionStatus,
  WebsiteThreatEvidence,
} from '../types';
import { deduplicateIndicatorsWithSavings } from '../context/deduplication';
import { evaluateContext } from '../context/evaluator';
import { calculateRiskScore } from '../scoring/calculator';
import {
  generateActionChecklist,
  generateStructuredRecommendations,
} from '../explainability/recommendations';
import { MANDATORY_LIMITATIONS_DISCLOSURE } from '../explainability/formatter';
import { detectWebsitePhishingAndExtortionContent } from './phishingContentDetector';
import { detectWebsiteCredentialRequests } from './credentialRequestDetector';
import { detectWebsiteBrandImpersonation } from './brandImpersonationDetector';
import { detectSuspiciousWebsiteForms } from './suspiciousFormDetector';
import { analyzeExtractedExternalLinks } from './externalLinkAnalyzer';

function mapSeverityToEvidenceLevel(sev: SeverityLevel): WebsiteThreatEvidence['severity'] {
  if (sev === 'critical' || sev === 'high') return 'high';
  if (sev === 'moderate') return 'medium';
  return 'low';
}

export function mapIndicatorToWebsiteEvidence(ind: ThreatIndicator): WebsiteThreatEvidence {
  return {
    id: ind.ruleId,
    category: ind.category,
    indicator: ind.title,
    description: ind.explanation,
    matchedText: ind.matchedEvidence,
    location: ind.location,
    whyItMatters: ind.whyItMatters || ind.recommendation,
    severity: mapSeverityToEvidenceLevel(ind.severity),
    confidence: ind.confidence,
  };
}

export function createEmptyWebsiteContentResult(
  status: WebsiteInspectionStatus = 'not_requested',
  errorCode?: WebsiteContentAnalysisResult['errorCode'],
  errorMessage?: string
): WebsiteContentAnalysisResult {
  const emptyBreakdown: ScoreBreakdown = {
    baseScore: 0,
    deduplicationSavings: 0,
    contextMultiplier: 1.0,
    contextAdjustments: [
      status === 'not_requested'
        ? 'Website content inspection was not requested; evaluation reflects passive URL structure only.'
        : status === 'pending'
        ? 'Website content inspection is currently in progress.'
        : 'Website content could not be retrieved; missing or failed retrieval adds zero risk points.',
    ],
    finalScore: 0,
    contributingFactors: [],
  };

  return {
    status,
    findings: [],
    evidence: [],
    contentScore: 0,
    contentTier: 'low',
    scoreBreakdown: emptyBreakdown,
    errorCode,
    errorMessage,
  };
}

/**
 * Evaluates extracted webpage snapshot independently from URL parsing heuristics.
 * Guarantees retrieval failure / blocked states never add points or falsely infer malicious intent.
 */
export function analyzeWebsiteContent(
  extraction: WebsiteInspectionExtraction,
  urlAnalysis?: DetailedUrlAnalysis
): WebsiteContentAnalysisResult {
  if (extraction.status === 'failed' || extraction.status === 'blocked_by_policy') {
    const empty = createEmptyWebsiteContentResult(
      extraction.status,
      extraction.errorCode,
      extraction.errorMessage
    );
    return {
      ...empty,
      extraction,
    };
  }

  const rawFindings: ThreatIndicator[] = [
    ...detectWebsitePhishingAndExtortionContent(extraction),
    ...detectWebsiteCredentialRequests(extraction, urlAnalysis),
    ...detectWebsiteBrandImpersonation(extraction),
    ...detectSuspiciousWebsiteForms(extraction),
    ...analyzeExtractedExternalLinks(extraction),
  ];

  const { deduplicated, savings } = deduplicateIndicatorsWithSavings(rawFindings);

  const visibleContextText = [
    extraction.metadata?.title || '',
    extraction.metadata?.metaDescription || '',
    extraction.content?.mainVisibleText || '',
  ]
    .filter(Boolean)
    .join(' ');

  const contextEval = evaluateContext(visibleContextText, deduplicated);
  const wordCount = Math.max(
    3,
    visibleContextText.trim() ? visibleContextText.trim().split(/\s+/).length : 3
  );

  const scoreResult = calculateRiskScore(
    contextEval.indicators,
    contextEval.contextMultiplier,
    wordCount,
    savings,
    contextEval.contextAdjustments
  );

  const evidence = contextEval.indicators.map(mapIndicatorToWebsiteEvidence);

  return {
    status: extraction.status,
    extraction,
    findings: contextEval.indicators,
    evidence,
    contentScore: scoreResult.score,
    contentTier: scoreResult.tier,
    scoreBreakdown: scoreResult.scoreBreakdown,
    errorCode: extraction.errorCode,
    errorMessage: extraction.errorMessage,
  };
}

/**
 * Merges independent passive URL structure assessment with optional website content assessment
 * using CyberShield's single canonical scoring formula and cross-layer deduplication.
 */
export function combineUrlAndWebsiteAssessments(
  urlAnalysisResult: ThreatAssessmentResult,
  websiteContentResult: WebsiteContentAnalysisResult
): CombinedUrlAssessmentResult {
  const urlFindingsTagged: ThreatIndicator[] = urlAnalysisResult.findings.map((f) => ({
    ...f,
    sourceLayer: f.sourceLayer || 'url_structure',
  }));

  const isWebsiteAnalyzed =
    websiteContentResult.status === 'completed' ||
    websiteContentResult.status === 'partially_completed';

  if (!isWebsiteAnalyzed) {
    const updatedUrlOnly: ThreatAssessmentResult = {
      ...urlAnalysisResult,
      findings: urlFindingsTagged,
      assessmentMode: 'passive_only',
      urlStructureScore: urlAnalysisResult.score,
      websiteAnalysis: websiteContentResult,
    };
    return {
      urlAnalysisResult: updatedUrlOnly,
      websiteContentResult,
      combinedResult: updatedUrlOnly,
      assessmentMode: 'passive_only',
    };
  }

  const contentFindingsTagged: ThreatIndicator[] = websiteContentResult.findings.map((f) => ({
    ...f,
    sourceLayer: f.sourceLayer || 'website_content',
  }));

  const mergedRaw = [...urlFindingsTagged, ...contentFindingsTagged];
  const { deduplicated, savings } = deduplicateIndicatorsWithSavings(mergedRaw);

  const extraction = websiteContentResult.extraction;
  const contextText = [
    extraction?.metadata?.title || '',
    extraction?.metadata?.metaDescription || '',
    extraction?.content?.mainVisibleText || '',
  ]
    .filter(Boolean)
    .join(' ');

  const contextEval = evaluateContext(contextText, deduplicated);
  let contextMultiplier = contextEval.contextMultiplier;
  const contextAdjustments = [...contextEval.contextAdjustments];

  // Cross-layer compound check: suspicious URL domain + deceptive page content (without educational attenuation)
  const hasActiveUrlSignal = urlFindingsTagged.some((f) => f.severity !== 'informational' && f.weight > 0);
  const hasActiveContentSignal = contentFindingsTagged.some(
    (f) => f.severity !== 'informational' && f.weight > 0
  );

  if (
    !contextEval.isEducationalOrAdvisory &&
    contextMultiplier === 1.0 &&
    hasActiveUrlSignal &&
    hasActiveContentSignal
  ) {
    contextMultiplier = 1.15;
    contextAdjustments.push(
      'Cross-Layer Web Compound Risk (+15% severity amplification): Suspicious domain structure corroborated by deceptive webpage content.'
    );
  }

  const isValidUrl = urlAnalysisResult.urlAnalyses[0]?.parsingStatus === 'valid';
  const wordCount = isValidUrl ? 5 : 1;

  const combinedScoreRes = calculateRiskScore(
    contextEval.indicators,
    contextMultiplier,
    wordCount,
    savings,
    contextAdjustments
  );

  // Determine dominant primary category while preserving URL context if low risk
  let primaryCategory: ThreatCategory = urlAnalysisResult.primaryCategory || 'url';
  const nonInfo = contextEval.indicators.filter((i) => i.severity !== 'informational' && i.weight > 0);
  if (nonInfo.some((i) => i.category === 'digital_arrest')) {
    primaryCategory = 'digital_arrest';
  } else if (nonInfo.some((i) => i.category === 'impersonation' || i.category === 'phishing')) {
    primaryCategory = 'phishing';
  }

  const recommendations = generateStructuredRecommendations(
    contextEval.indicators,
    combinedScoreRes.tier,
    primaryCategory
  );
  const actionChecklist = generateActionChecklist(
    contextEval.indicators,
    combinedScoreRes.tier,
    primaryCategory
  );

  const combinedLimitations = [
    ...MANDATORY_LIMITATIONS_DISCLOSURE.slice(1),
    'Two-Layer Web Assessment Disclosure: Passive URL parsing runs in-memory without network calls. Optional Website Inspection performs a single static HTTP(S) GET snapshot through a security-restricted proxy without executing JavaScript, submitting forms, or forwarding user credentials.',
  ];

  const combinedResult: ThreatAssessmentResult = {
    ...urlAnalysisResult,
    score: combinedScoreRes.score,
    tier: combinedScoreRes.tier,
    headline: combinedScoreRes.headline,
    summary: combinedScoreRes.summary,
    isInconclusive: combinedScoreRes.isInconclusive,
    contextMultiplier,
    primaryCategory,
    findings: contextEval.indicators,
    recommendations,
    actionChecklist,
    scoreBreakdown: combinedScoreRes.scoreBreakdown,
    limitations: combinedLimitations,
    assessmentMode: 'complete_assessment',
    urlStructureScore: urlAnalysisResult.score,
    websiteAnalysis: websiteContentResult,
  };

  return {
    urlAnalysisResult,
    websiteContentResult,
    combinedResult,
    assessmentMode: 'complete_assessment',
  };
}
