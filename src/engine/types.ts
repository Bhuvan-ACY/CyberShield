export type SeverityLevel = 'informational' | 'low' | 'moderate' | 'high' | 'critical';

export type RiskTier = 'low' | 'moderate' | 'high' | 'very_high';

export type ThreatCategory =
  | 'phishing'
  | 'digital_arrest'
  | 'financial_fraud'
  | 'impersonation'
  | 'urgency'
  | 'url'
  | 'app_metadata'
  | 'general';

export interface ThreatIndicator {
  ruleId: string;
  title: string;
  category: ThreatCategory;
  weight: number; // Contributing base points before context scaling
  severity: SeverityLevel;
  matchedEvidence: string;
  explanation: string;
  recommendation: string;
  startSpan?: number;
  endSpan?: number;
  ruleVersion?: string;
  contextTag?: string;
  sourceLayer?: 'url_structure' | 'website_content' | 'message' | 'app_metadata' | 'qr';
  location?: string;
  whyItMatters?: string;
  confidence?: number;
  dedupeGroup?: string;
}

export interface ScoreContributingFactor {
  ruleId: string;
  title: string;
  severity: SeverityLevel;
  basePoints: number;
  adjustedPoints: number;
  rationale: string;
}

export interface ScoreBreakdown {
  baseScore: number;
  deduplicationSavings: number;
  contextMultiplier: number;
  contextAdjustments: string[];
  finalScore: number;
  contributingFactors: ScoreContributingFactor[];
}

export interface DetailedUrlAnalysis {
  rawUrl: string;
  normalizedUrl?: string;
  parsedHostname: string;
  registeredDomain?: string;
  subdomainDepth?: number;
  protocol: string;
  port?: string;
  path: string;
  searchParams: string;
  isIpAddress: boolean;
  isIpv6Address?: boolean;
  isShortener: boolean;
  hasAuthSyntax: boolean;
  hasExcessiveSubdomains: boolean;
  hasPunycode?: boolean;
  hasObfuscatedEncoding?: boolean;
  suspiciousTld?: string;
  suspiciousPathSegments?: string[];
  suspiciousQueryParams?: string[];
  redirectParams?: string[];
  embeddedUrlsInQueryOrPath?: string[];
  brandInPath?: {
    brand: string;
    official: string;
  };
  lookalikeDetected?: {
    brand: string;
    official: string;
    similarity: number;
    explanation: string;
  };
  structuralFindings: string[];
  parsingStatus: 'valid' | 'malformed' | 'unsupported_protocol';
  limitations: string[];
}

export type WebsiteInspectionStatus =
  | 'not_requested'
  | 'pending'
  | 'completed'
  | 'partially_completed'
  | 'failed'
  | 'blocked_by_policy';

export type WebsiteInspectionErrorCode =
  | 'INVALID_URL'
  | 'UNSUPPORTED_PROTOCOL'
  | 'UNSUPPORTED_PORT'
  | 'RESTRICTED_DESTINATION'
  | 'DNS_RESOLUTION_FAILED'
  | 'DNS_VALIDATION_FAILED'
  | 'DNS_REBINDING_DETECTED'
  | 'REDIRECT_LIMIT_EXCEEDED'
  | 'REDIRECT_BLOCKED'
  | 'CONNECTION_TIMEOUT'
  | 'UNSUPPORTED_CONTENT_TYPE'
  | 'RESPONSE_TOO_LARGE'
  | 'EMPTY_HTML'
  | 'HTML_PARSE_ERROR'
  | 'RATE_LIMIT_EXCEEDED'
  | 'AUTH_REQUIRED'
  | 'EDGE_FUNCTION_UNAVAILABLE'
  | 'UPSTREAM_HTTP_ERROR'
  | 'RETRIEVAL_FAILED';

export interface ExtractedWebsiteMetadata {
  title: string;
  metaDescription: string;
  canonicalUrl?: string;
  language?: string;
  openGraph: {
    title?: string;
    description?: string;
    siteName?: string;
    type?: string;
    url?: string;
  };
  httpStatus: number;
  contentType: string;
  finalUrl: string;
  redirectChain: string[];
  retrievedAt: string;
  transportSecurityNote?: string;
}

export interface ExtractedFormInputSummary {
  type: string;
  name?: string;
  label?: string;
  isSensitive: boolean;
}

export interface ExtractedFormSummary {
  action?: string;
  method: string;
  hasPasswordField: boolean;
  hasPaymentOrSensitiveField: boolean;
  isCrossOriginAction: boolean;
  resolvedActionDomain?: string;
  inputs: ExtractedFormInputSummary[];
}

export interface ExtractedLinkSummary {
  text: string;
  href: string;
  resolvedUrl?: string;
  isRelative: boolean;
  isExternal: boolean;
  hostname?: string;
  suspiciousFlags: string[];
}

export interface ExtractedWebsiteContent {
  mainVisibleText: string;
  headings: string[];
  paragraphs: string[];
  labels: string[];
  buttonTexts: string[];
  truncated: boolean;
  originalByteLength: number;
  extractionNotice: string;
}

export interface WebsiteBrandReference {
  brand: string;
  officialDomain: string;
  source: 'title' | 'visible_text' | 'open_graph' | 'meta';
  matchedText: string;
  matchesHostname: boolean;
}

export interface WebsiteInspectionExtraction {
  submittedUrl: string;
  normalizedUrl: string;
  domain: string;
  status: Exclude<WebsiteInspectionStatus, 'not_requested' | 'pending'>;
  metadata?: ExtractedWebsiteMetadata;
  content?: ExtractedWebsiteContent;
  forms: ExtractedFormSummary[];
  passwordFieldCount: number;
  sensitiveFieldCount: number;
  links: ExtractedLinkSummary[];
  externalLinkCount: number;
  brandReferences: WebsiteBrandReference[];
  errorCode?: WebsiteInspectionErrorCode;
  errorMessage?: string;
  partialWarnings?: string[];
}

export interface WebsiteThreatEvidence {
  id: string;
  category: string;
  indicator: string;
  description: string;
  matchedText?: string;
  location?: string;
  whyItMatters?: string;
  severity: 'low' | 'medium' | 'high';
  confidence?: number;
}

export interface WebsiteContentAnalysisResult {
  status: WebsiteInspectionStatus;
  extraction?: WebsiteInspectionExtraction;
  findings: ThreatIndicator[];
  evidence: WebsiteThreatEvidence[];
  contentScore: number;
  contentTier: RiskTier;
  scoreBreakdown: ScoreBreakdown;
  errorCode?: WebsiteInspectionErrorCode;
  errorMessage?: string;
}

export interface ActionableRecommendation {
  id: string;
  title: string;
  category: ThreatCategory;
  priority: 'immediate' | 'next_steps' | 'preventive';
  actionInstructions: string;
  explanation: string;
  relatedRuleIds: string[];
  officialResource?: {
    name: string;
    contact?: string;
    url?: string;
    phone?: string;
  };
}

export interface ThreatAssessmentResult {
  score: number; // 0 to 100 integer
  tier: RiskTier;
  headline: string;
  summary: string;
  isInconclusive: boolean;
  contextMultiplier: number;
  primaryCategory: ThreatCategory;
  findings: ThreatIndicator[];
  extractedUrls: string[];
  actionChecklist: string[];
  recommendations: ActionableRecommendation[];
  scoreBreakdown: ScoreBreakdown;
  urlAnalyses: DetailedUrlAnalysis[];
  submittedText?: string;
  limitations: string[];
  analyzedAt: string;
  reportId: string;
  engineVersion: string;
  assessmentMode?: 'passive_only' | 'complete_assessment';
  urlStructureScore?: number;
  websiteAnalysis?: WebsiteContentAnalysisResult;
}

export interface CombinedUrlAssessmentResult {
  urlAnalysisResult: ThreatAssessmentResult;
  websiteContentResult: WebsiteContentAnalysisResult;
  combinedResult: ThreatAssessmentResult;
  assessmentMode: 'passive_only' | 'complete_assessment';
}

export interface AppMetadataPayload {
  appName: string;
  packageId?: string;
  installationSource:
    | 'Google Play Store'
    | 'Apple App Store'
    | 'Direct APK Download / Web'
    | 'WhatsApp / Telegram Link'
    | 'Unknown / Third-Party';
  permissions: string[];
  claimedPublisher?: string;
}

export type AnalysisInputType = 'message' | 'url' | 'app' | 'qr';

export interface QrPayload {
  rawContent: string;
  isUrl: boolean;
  detectedType: 'url' | 'upi' | 'text' | 'unknown';
}

export interface ThreatAnalysisRequest {
  type: AnalysisInputType;
  messageText?: string;
  url?: string;
  appMetadata?: AppMetadataPayload;
  qrPayload?: QrPayload;
}
