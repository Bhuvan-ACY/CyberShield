import { ThreatIndicator } from '../types';

interface PhishRuleDef {
  id: string;
  title: string;
  weight: number;
  severity: ThreatIndicator['severity'];
  regex: RegExp;
  explanation: string;
  recommendation: string;
}

const PHISHING_RULES: PhishRuleDef[] = [
  {
    id: 'RULE_PHISH_OTP',
    title: 'Sensitive Credential / OTP Solicitation',
    weight: 35,
    severity: 'critical',
    regex: /\b(?:share|send|enter|reply\s+with|provide|forward|submit)\b.*?\b(?:otp|one[\s-]?time[\s-]?password|pin|cvv|net[\s-]?banking password|card details|login credentials)\b|\b(?:verify\s+(?:your\s+)?(?:password\s+and\s+otp|otp\s+and\s+password|login\s+credentials|banking\s+password))\b|\b(?:share\s+your\s+(?:\d+[\s-]?digit\s+)?(?:code|otp))\b/i,
    explanation:
      'The message explicitly solicits one-time passwords (OTP), banking PINs, or security credentials. Legitimate institutions and banks never ask for OTPs or passwords via SMS, chat, or email.',
    recommendation:
      'Never share your OTP, PIN, or banking passwords with anyone, even if the caller or message claims to represent your bank or police.',
  },
  {
    id: 'RULE_PHISH_SUSP_LINK_REQUEST',
    title: 'Credential Verification via External Link',
    weight: 30,
    severity: 'high',
    regex: /\b(?:verify|validate|update|reactivate|unlock)\b.*?\b(?:password|account|credentials|profile|pan|aadhaar)\b.*?\b(?:using\s+(?:this\s+)?link|via\s+(?:this\s+)?link|click\s+(?:here|the\s+link)|through\s+(?:the\s+)?link|at\s+https?:\/\/)\b/i,
    explanation:
      'The message directs you to verify, update, or authenticate sensitive credentials by clicking an external link. Phishing links lead to deceptive replica sites designed to steal logins.',
    recommendation:
      'Never enter credentials via links in text messages or emails. Type the official website address directly into your browser or use official mobile apps.',
  },
  {
    id: 'RULE_PHISH_URGENCY',
    title: 'Artificial Urgency & Threat of Suspension',
    weight: 20,
    severity: 'moderate',
    regex: /\b(?:within\s+\d+\s+(?:hours?|mins?|minutes?)|immediately|urgent(?:ly)?|account\s+(?:will\s+be\s+)?(?:suspended|blocked|deactivated|closed)\s+today|action\s+required\s+now|last\s+chance|final\s+notice|deactivated\s+today|suspended\s+today)\b/i,
    explanation:
      'The message uses psychological time pressure and imminent suspension threats to force hasty compliance before the victim can independently verify the claim.',
    recommendation:
      'Pause and verify independently. Genuine banks and utility providers do not terminate accounts abruptly within hours without formal written notice.',
  },
  {
    id: 'RULE_PHISH_KYC',
    title: 'Deceptive KYC / Document Expiry Lure',
    weight: 25,
    severity: 'high',
    regex: /\b(?:kyc\s+(?:has\s+)?expired|update\s+(?:your\s+)?(?:kyc|pan\s+card|aadhaar)|pan\s+(?:is\s+)?blocked|aadhaar\s+(?:linking|verification)|electricity\s+(?:power\s+)?(?:will\s+be\s+)?disconnected|unpaid\s+electricity\s+bill|electricity\s+bill\s+(?:is\s+)?not\s+updated)\b/i,
    explanation:
      'Scammers impersonate banks or utility providers claiming your KYC, PAN card, or electricity account is suspended to manipulate you into opening malicious portals.',
    recommendation:
      'Never update KYC via SMS links or phone calls. Visit your bank branch or the official verified mobile banking application directly.',
  },
  {
    id: 'RULE_PHISH_FINANCIAL',
    title: 'Unsolicited Financial / Reward Lure',
    weight: 20,
    severity: 'moderate',
    regex: /\b(?:lottery\s+winner|won\s+(?:rs\.?|inr|cash|\$)|claim\s+(?:your\s+)?(?:reward|prize|cashback)|congratulations\s+you\s+won)\b/i,
    explanation:
      'The message presents unsolicited lottery winnings or unearned rewards designed to bait you into interacting with fraud links.',
    recommendation:
      'Do not click links offering unearned refunds or prizes. Genuine lotteries or rewards do not contact winners through informal messages.',
  },
];

// Benign OTP Pattern (Receipt with advisory, not solicitation)
const BENIGN_OTP_REGEX = /\b(?:your\s+(?:verification|one[\s-]?time|security|login|otp)\s+(?:code|password|is\s+code)\b|code\s+is\s+\d{4,8}|otp\s+is\s+\d{4,8})\b.*?\b(?:do\s+not\s+share|never\s+share|keep\s+confidential|valid\s+for\s+\d+\s+min)\b/i;

// Benign Transaction Alert Pattern
const BENIGN_TRANSACTION_REGEX = /\b(?:transaction\s+(?:was\s+)?completed\s+successfully|successfully\s+(?:debited|credited)|has\s+been\s+credited\s+with|avl\s+bal(?:ance)?\s+is\s+inr|contact\s+(?:the\s+)?bank\s+using\s+its\s+official\s+number)\b/i;

/**
 * Evaluates phishing rules against normalized text string.
 */
export function evaluatePhishingRules(normalizedText: string): ThreatIndicator[] {
  const indicators: ThreatIndicator[] = [];

  // 1. Check for Benign OTP Notification (e.g. "Your verification code is 123456. Do not share it with anyone.")
  const isBenignOtp = BENIGN_OTP_REGEX.test(normalizedText);
  const isBenignTx = BENIGN_TRANSACTION_REGEX.test(normalizedText);

  // Check if there is explicit credential solicitation or suspicious external links
  const hasCredentialSolicitation =
    /\b(?:share|send|enter|provide|reply\s+with|forward)\s+(?:your\s+|the\s+)?(?:otp|code|pin|password)|verify\s+(?:your\s+)?(?:password|credentials)/i.test(
      normalizedText
    );

  if (isBenignOtp && !hasCredentialSolicitation) {
    const match = normalizedText.match(BENIGN_OTP_REGEX);
    indicators.push({
      ruleId: 'INFO_BENIGN_OTP',
      title: 'Legitimate Verification Code (OTP) Notification',
      category: 'general',
      weight: 0,
      severity: 'informational',
      matchedEvidence: match ? match[0] : 'Your verification code is ... Do not share it with anyone.',
      explanation:
        'This message is an informational OTP receipt notification. It includes standard security guidance warning not to share the verification code with anyone.',
      recommendation:
        'Adhere to the security advisory in the message: Never forward or share this code with anyone, including bank representatives or callers.',
      startSpan: match?.index,
      endSpan: match?.index !== undefined && match ? match.index + match[0].length : undefined,
    });
    return indicators;
  }

  if (isBenignTx && !hasCredentialSolicitation) {
    const match = normalizedText.match(BENIGN_TRANSACTION_REGEX);
    indicators.push({
      ruleId: 'INFO_BENIGN_TRANSACTION',
      title: 'Standard Bank Transaction Confirmation Alert',
      category: 'general',
      weight: 0,
      severity: 'informational',
      matchedEvidence: match ? match[0] : 'Transaction completed successfully.',
      explanation:
        'The communication appears to be a standard banking transaction notification. It advises contacting official bank customer support if the activity was unauthorized.',
      recommendation:
        'Verify your bank account balance directly in your official banking application. If you did not make this transaction, call the official customer care number printed on your card.',
      startSpan: match?.index,
      endSpan: match?.index !== undefined && match ? match.index + match[0].length : undefined,
    });
    return indicators;
  }

  // 2. Evaluate malicious phishing rules
  for (const rule of PHISHING_RULES) {
    const match = normalizedText.match(rule.regex);
    if (match) {
      indicators.push({
        ruleId: rule.id,
        title: rule.title,
        category: 'phishing',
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
