export type IncidentCategory =
  | 'money_transferred'
  | 'digital_arrest'
  | 'otp_shared'
  | 'credentials_shared'
  | 'suspicious_link'
  | 'suspicious_app'
  | 'identity_theft'
  | 'suspicious_message';

export interface IncidentCategoryMeta {
  id: IncidentCategory;
  title: string;
  shortDesc: string;
  iconName: string;
  urgencyLevel: 'critical' | 'high' | 'moderate' | 'low';
}

export interface IncidentQuestionOption {
  id: string;
  label: string;
  description?: string;
  isHighRisk?: boolean;
}

export interface IncidentQuestion {
  id: string;
  question: string;
  helpText?: string;
  options: IncidentQuestionOption[];
}

export interface PrioritizedAction {
  id: string;
  title: string;
  urgency: 'immediate' | 'next_steps' | 'preventive';
  instructions: string;
  officialContact?: {
    name: string;
    phone?: string;
    url?: string;
  };
}

export interface EvidenceItem {
  id: string;
  label: string;
  description: string;
  importance: 'critical' | 'recommended' | 'optional';
  howToPreserve: string;
}

export interface IncidentGuidanceResult {
  category: IncidentCategory;
  answers: Record<string, string>;
  isGoldenHour: boolean;
  headline: string;
  summary: string;
  actions: PrioritizedAction[];
  evidenceChecklist: EvidenceItem[];
}
