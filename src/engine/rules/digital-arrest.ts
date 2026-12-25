import { ThreatIndicator } from '../types';

interface DigitalArrestRuleDef {
  id: string;
  title: string;
  weight: number;
  severity: ThreatIndicator['severity'];
  regex: RegExp;
  explanation: string;
  recommendation: string;
}

const DIGITAL_ARREST_RULES: DigitalArrestRuleDef[] = [
  {
    id: 'RULE_ARREST_AGENCY',
    title: 'Law Enforcement / Regulatory Impersonation',
    weight: 35,
    severity: 'critical',
    regex: /\b(?:cbi|central\s+bureau\s+of\s+investigation|enforcement\s+directorate|ncb|narcotics\s+control\s+bureau|crime\s+branch|customs\s+department|mumbai\s+police|delhi\s+police|supreme\s+court|trai|rbi\s+officer|law[\s-]?enforcement(?:\s+(?:office|officer|agency|department))?|police\s+(?:officer|station|department|headquarters))\b/i,
    explanation:
      'Claims to be Police, CBI, ED, Customs, or TRAI—a common digital arrest scam opener.',
    recommendation:
      'Real agencies never investigate or send summons via WhatsApp, Skype, or calls. Hang up.',
  },
  {
    id: 'RULE_ARREST_COERCION',
    title: 'Coercive Arrest / Legal Detention Threat',
    weight: 30,
    severity: 'high',
    regex: /\b(?:arrest\s+warrant|non[\s-]?bailable\s+warrant|asset\s+seizure|bank\s+account\s+freez(?:e|ing)|illegal\s+parcel|parcel\s+(?:is\s+)?seized|drugs\s+(?:found|seized)|passports?\s+(?:found|seized|and\s+contraband)|contraband|money\s+laundering\s+(?:case|investigation)|sim\s+card\s+disconnected\s+by\s+trai|(?:you\s+)?will\s+be\s+arrested(?:\s+today)?|police\s+will\s+arrest)\b/i,
    explanation:
      'Uses fake arrest warrants, parcel seizures, or laundering threats to create panic.',
    recommendation:
      'Real warrants are served in person with formal papers, never via chat or calls.',
  },
  {
    id: 'RULE_ARREST_ISOLATION',
    title: 'Video Call Isolation & Secrecy Demand',
    weight: 35,
    severity: 'critical',
    regex: /\b(?:(?:skype|whatsapp|zoom)\s+video\s+call|stay\s+on\s+(?:the\s+)?call|do\s+not\s+hang\s+up|confidential\s+investigation|national\s+security\s+secrecy|do\s+not\s+(?:tell|inform)\s+(?:family|lawyer|anyone)|camera\s+must\s+remain\s+on|maintain\s+(?:complete\s+)?secrecy)\b/i,
    explanation:
      'Demands staying on a video call and hiding it from family to isolate you.',
    recommendation:
      'End the video call, block the caller, and tell family or local police.',
  },
  {
    id: 'RULE_ARREST_EXTORTION',
    title: 'Coercive Fund Transfer / Fake Legal Clearance Escrow',
    weight: 40,
    severity: 'critical',
    regex: /\b(?:transfer\s+(?:the\s+)?(?:money|funds|amount)\s+(?:immediately|to\s+avoid\s+arrest)|transfer\s+(?:money|funds|amount)\s+to\s+(?:[a-z]+\s+)*(?:rbi|government|escrow|verification|safety|clearance)(?:\s+[a-z]+)*\s+account|clearance\s+fee|refundable\s+security\s+deposit|asset\s+verification\s+account|temporary\s+bond|verification\s+deposit)\b/i,
    explanation:
      'Demands transferring money to a fake "RBI", "clearance", or "escrow" safety account.',
    recommendation:
      'Never transfer money. Government agencies have no "safety accounts". Dial 1930 now.',
  },
];

/**
 * Evaluates digital arrest rules against normalized text string.
 */
export function evaluateDigitalArrestRules(normalizedText: string): ThreatIndicator[] {
  const indicators: ThreatIndicator[] = [];

  for (const rule of DIGITAL_ARREST_RULES) {
    const match = normalizedText.match(rule.regex);
    if (match) {
      indicators.push({
        ruleId: rule.id,
        title: rule.title,
        category: 'digital_arrest',
        weight: rule.weight,
        severity: rule.severity,
        matchedEvidence: match[0],
        explanation: rule.explanation,
        recommendation: rule.recommendation,
        startSpan: match.index,
        endSpan: match.index !== undefined ? match.index + match[0].length : undefined,
      });
    }
  }

  return indicators;
}
