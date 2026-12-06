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
  status: 'completed' | 'partially_completed' | 'failed' | 'blocked_by_policy';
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

export interface InspectWebsiteResponse {
  ok: boolean;
  extraction: WebsiteInspectionExtraction;
}
