import {
  ThreatAnalysisRequest,
  ThreatAssessmentResult,
  ThreatIndicator,
  ThreatCategory,
  DetailedUrlAnalysis,
} from './types';
import { normalizeText } from './preprocessor/normalizer';
import { extractEmbeddedUrls } from './preprocessor/urlExtractor';
import { evaluatePhishingRules } from './rules/phishing';
import { evaluateDigitalArrestRules } from './rules/digital-arrest';
import { evaluateFinancialFraudRules } from './rules/financial-fraud';
import { evaluateUrlRules, analyzeUrlStructure } from './rules/url';
import { evaluateAppMetadataRules } from './rules/app-metadata';
import { deduplicateIndicatorsWithSavings } from './context/deduplication';
import { evaluateContext } from './context/evaluator';
import { calculateRiskScore } from './scoring/calculator';
import {
  generateStructuredRecommendations,
  generateActionChecklist,
} from './explainability/recommendations';
import { MANDATORY_LIMITATIONS_DISCLOSURE } from './explainability/formatter';

export * from './types';
export * from './explainability/formatter';
export * from './explainability/recommendations';
export * from './explainability/redactor';
export * from './rules/url';
export * from './preprocessor/qrDecoder';
export * from './website/security';
export * from './website/htmlExtractor';
export * from './website/phishingContentDetector';
export * from './website/credentialRequestDetector';
export * from './website/brandImpersonationDetector';
export * from './website/suspiciousFormDetector';
export * from './website/externalLinkAnalyzer';
export * from './website/websiteContentAnalyzer';

/**
 * Primary Engine Orchestrator
 * Executes pure deterministic threat analysis in-memory without any network calls or data retention.
 */
export function runThreatAnalysis(request: ThreatAnalysisRequest): ThreatAssessmentResult {
  const rawFindings: ThreatIndicator[] = [];
  let extractedUrls: string[] = [];
  const urlAnalyses: DetailedUrlAnalysis[] = [];
  let wordCount = 0;
  let primaryCategory: ThreatCategory = 'general';
  let processedText = '';
  let submittedText = '';

  if (request.type === 'message') {
    primaryCategory = 'phishing';
    const text = request.messageText || '';
    submittedText = text;
    const normalized = normalizeText(text);
    processedText = normalized.normalizedText;
    wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;

    // 1. Phishing evaluations
    const phishIndicators = evaluatePhishingRules(normalized.normalizedText);
    rawFindings.push(...phishIndicators);

    // 2. Digital Arrest evaluations
    const arrestIndicators = evaluateDigitalArrestRules(normalized.normalizedText);
    rawFindings.push(...arrestIndicators);

    // 3. Financial Fraud evaluations
    const finFraudIndicators = evaluateFinancialFraudRules(normalized.normalizedText);
    rawFindings.push(...finFraudIndicators);

    // Determine primary category dominance
    if (arrestIndicators.length > 0) {
      primaryCategory = 'digital_arrest';
    } else if (finFraudIndicators.length > 0 && phishIndicators.length === 0) {
      primaryCategory = 'financial_fraud';
    }

    // 4. Extract embedded URLs and run static structural URL analysis
    extractedUrls = extractEmbeddedUrls(text);
    for (const url of extractedUrls) {
      const urlAnalysis = analyzeUrlStructure(url);
      urlAnalyses.push(urlAnalysis);

      const urlIndicators = evaluateUrlRules(url);
      rawFindings.push(...urlIndicators);
    }
  } else if (request.type === 'url') {
    primaryCategory = 'url';
    const url = (request.url || '').trim();
    submittedText = url;
    processedText = url;
    extractedUrls = url ? [url] : [];

    if (url) {
      const urlAnalysis = analyzeUrlStructure(url);
      urlAnalyses.push(urlAnalysis);
      wordCount = urlAnalysis.parsingStatus === 'valid' ? 3 : 1;

      const urlIndicators = evaluateUrlRules(url);
      rawFindings.push(...urlIndicators);
    } else {
      wordCount = 0;
    }
  } else if (request.type === 'app' && request.appMetadata) {
    primaryCategory = 'app_metadata';
    submittedText = `Application: ${request.appMetadata.appName} (Source: ${request.appMetadata.installationSource})\nPermissions: ${request.appMetadata.permissions.join(', ')}`;
    processedText = `${request.appMetadata.appName} ${request.appMetadata.installationSource} ${request.appMetadata.permissions.join(' ')}`;
    wordCount = request.appMetadata.permissions.length + 2;

    const appIndicators = evaluateAppMetadataRules(request.appMetadata);
    rawFindings.push(...appIndicators);
  } else if (request.type === 'qr' && request.qrPayload) {
    const raw = request.qrPayload.rawContent;
    submittedText = `[Decoded QR Code Content (${request.qrPayload.detectedType.toUpperCase()})]:\n${raw}`;
    processedText = raw;
    wordCount = raw.trim() ? raw.trim().split(/\s+/).length : 0;

    if (request.qrPayload.isUrl) {
      primaryCategory = 'url';
      extractedUrls = [raw];
      const urlAnalysis = analyzeUrlStructure(raw);
      urlAnalyses.push(urlAnalysis);
      const urlIndicators = evaluateUrlRules(raw);
      rawFindings.push(...urlIndicators);
    } else if (request.qrPayload.detectedType === 'upi') {
      primaryCategory = 'financial_fraud';
      const finIndicators = evaluateFinancialFraudRules(raw);
      rawFindings.push(...finIndicators);
      if (finIndicators.length === 0) {
        rawFindings.push({
          ruleId: 'INFO_QR_UPI_PAYMENT',
          title: 'Decoded UPI QR Payment Payload',
          category: 'financial_fraud',
          weight: 15,
          severity: 'moderate',
          matchedEvidence: raw.substring(0, 80),
          explanation:
            'This QR code encodes an active UPI payment request. Scanning payment QR codes in mobile banking apps authorizes money to LEAVE your account. Remember: receiving money NEVER requires scanning a QR code or entering your UPI PIN.',
          recommendation:
            'Verify the payee name and amount before confirming any UPI transaction. If anyone claims you must scan this QR code to RECEIVE a refund or lottery prize, do NOT proceed.',
        });
      }
    } else {
      primaryCategory = 'general';
      const phish = evaluatePhishingRules(normalizeText(raw).normalizedText);
      const arrest = evaluateDigitalArrestRules(normalizeText(raw).normalizedText);
      const fin = evaluateFinancialFraudRules(normalizeText(raw).normalizedText);
      rawFindings.push(...phish, ...arrest, ...fin);
    }
  }

  // 5. Deduplicate indicators and compute point savings
  const { deduplicated, savings } = deduplicateIndicatorsWithSavings(rawFindings);

  // 6. Contextual evaluation (Educational context / compound multipliers)
  const contextEval = evaluateContext(processedText, deduplicated);

  // 7. Score calculation and classification with mathematical breakdown
  const scoreResult = calculateRiskScore(
    contextEval.indicators,
    contextEval.contextMultiplier,
    wordCount,
    savings,
    contextEval.contextAdjustments
  );

  // 8. Generate structured actionable recommendations
  const recommendations = generateStructuredRecommendations(
    contextEval.indicators,
    scoreResult.tier,
    primaryCategory
  );

  // 9. Generate backwards-compatible action checklist
  const actionChecklist = generateActionChecklist(
    contextEval.indicators,
    scoreResult.tier,
    primaryCategory
  );

  // Generate unique report identifier for incident tracking
  const reportId = `CS-${Date.now().toString(36).toUpperCase()}-${Math.random()
    .toString(36)
    .substring(2, 6)
    .toUpperCase()}`;

  return {
    score: scoreResult.score,
    tier: scoreResult.tier,
    headline: scoreResult.headline,
    summary: scoreResult.summary,
    isInconclusive: scoreResult.isInconclusive,
    contextMultiplier: contextEval.contextMultiplier,
    primaryCategory,
    findings: contextEval.indicators,
    extractedUrls,
    urlAnalyses,
    actionChecklist,
    recommendations,
    scoreBreakdown: scoreResult.scoreBreakdown,
    submittedText,
    reportId,
    engineVersion: 'v2.2-Deterministic',
    limitations: MANDATORY_LIMITATIONS_DISCLOSURE,
    analyzedAt: new Date().toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'medium',
      timeStyle: 'short',
    }),
  };
}
