import { ThreatIndicator } from '../types';

interface FinancialFraudRuleDef {
  id: string;
  title: string;
  weight: number;
  severity: ThreatIndicator['severity'];
  regex: RegExp;
  explanation: string;
  recommendation: string;
}

const FINANCIAL_FRAUD_RULES: FinancialFraudRuleDef[] = [
  {
    id: 'RULE_FIN_ADVANCE_FEE',
    title: 'Advance-Fee / Refund Processing Fee Scam',
    weight: 35,
    severity: 'critical',
    regex: /\b(?:refund\s+(?:is\s+)?approved|claim\s+your\s+refund|prize\s+(?:is\s+)?approved|lottery\s+approved|loan\s+(?:is\s+)?sanctioned)\b.*?\b(?:pay\s+(?:this\s+|a\s+|the\s+)?(?:processing\s+fee|clearance\s+fee|advance\s+fee|registration\s+fee|tax\s+fee|deposit)|transfer\s+(?:a\s+)?fee)\b|\b(?:pay\s+(?:this\s+|a\s+|the\s+)?(?:processing\s+fee|clearance\s+fee|advance\s+fee|registration\s+fee|tax\s+fee)\s+immediately\s+to\s+receive)\b/i,
    explanation:
      'The communication promises an approved refund, loan, or prize payout contingent on the victim paying an upfront "processing", "clearance", or "tax" fee. Legitimate refunds and banking transactions never require advance fee payments to release funds.',
    recommendation:
      'Never pay upfront fees to claim a refund, prize, or loan. Genuine refunds are credited directly back to the original source account without fees. Report suspicious demands to your bank and 1930.',
  },
  {
    id: 'RULE_FIN_INVESTMENT_LURE',
    title: 'Unrealistic Investment Return / Ponzi Lure',
    weight: 30,
    severity: 'high',
    regex: /\b(?:guaranteed\s+(?:returns?|profits?)|double\s+your\s+money|100%\s+risk[\s-]?free\s+investment|earn\s+rs\.?\s*\d+\s*(?:daily|per\s+day)\s+from\s+home|crypto\s+trading\s+pool|forex\s+guaranteed\s+profit)\b/i,
    explanation:
      'Promises of guaranteed returns, daily fixed profits, or risk-free crypto/forex trading pools are hallmark indicators of financial Ponzi schemes and unregulated task scams.',
    recommendation:
      'Legitimate market investments carry risk and never guarantee fixed daily returns. Verify investment firms exclusively through SEBI (sebi.gov.in).',
  },
  {
    id: 'RULE_FIN_URGENT_TRANSFER',
    title: 'Urgent Unverified Account Transfer Demand',
    weight: 35,
    severity: 'high',
    regex: /\b(?:transfer\s+(?:the\s+)?(?:money|funds|amount)\s+(?:urgently|immediately)\s+to\s+(?:account|upi|vpa)|send\s+money\s+to\s+(?:this\s+)?(?:personal|private|new)\s+account|pay\s+immediately\s+to\s+avoid\s+legal\s+action)\b/i,
    explanation:
      'Urgent demands to transfer money to unfamiliar bank accounts or UPI VPAs under manufactured threats or fabricated emergencies are designed to extract irreversible transactions.',
    recommendation:
      'Halt all transfers immediately. Verify payment requests in person or through independently obtained contact numbers. Never send funds to unverified individual accounts.',
  },
  {
    id: 'RULE_FIN_UNSOLICITED_CREDENTIALS',
    title: 'Payment Credential / Card CVV Solicitation',
    weight: 35,
    severity: 'critical',
    regex: /\b(?:share|enter|send|verify)\b.*?\b(?:credit\s+card\s+number|debit\s+card\s+number|cvv|card\s+expiry|atm\s+pin|upi\s+pin)\b/i,
    explanation:
      'Direct solicitation of payment card numbers, CVVs, ATM PINs, or UPI PINs. Entering your UPI PIN always authorizes money to LEAVE your account, never to receive money.',
    recommendation:
      'Remember: You NEVER need to enter a UPI PIN or disclose CVVs to receive money. Do not share payment credentials with anyone under any circumstances.',
  },
];

/**
 * Evaluates financial fraud and advance fee rules against normalized text string.
 */
export function evaluateFinancialFraudRules(normalizedText: string): ThreatIndicator[] {
  const indicators: ThreatIndicator[] = [];

  for (const rule of FINANCIAL_FRAUD_RULES) {
    const match = normalizedText.match(rule.regex);
    if (match) {
      indicators.push({
        ruleId: rule.id,
        title: rule.title,
        category: 'financial_fraud',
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
