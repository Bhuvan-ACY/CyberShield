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
  parsedHostname: string;
  protocol: string;
  port?: string;
  path: string;
  searchParams: string;
  isIpAddress: boolean;
  isShortener: boolean;
  hasAuthSyntax: boolean;
  hasExcessiveSubdomains: boolean;
  suspiciousTld?: string;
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
