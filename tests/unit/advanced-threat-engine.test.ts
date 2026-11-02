import { describe, it, expect } from 'vitest';
import {
  runThreatAnalysis,
  analyzeUrlStructure,
  formatDetailedThreatReport,
  formatAssessmentPlainText,
  redactSensitiveText,
} from '../../src/engine';

describe('Advanced Threat Analysis Engine (Tests A through K)', () => {
  // Test A: Benign OTP Message
  describe('Test A: Benign OTP Message', () => {
    it('recognizes OTP content without falsely classifying as phishing', () => {
      const input = 'Your verification code is 123456. Do not share it with anyone.';
      const result = runThreatAnalysis({
        type: 'message',
        messageText: input,
      });

      expect(result.score).toBe(0);
      expect(result.tier).toBe('low');
      expect(result.findings.some((f) => f.ruleId === 'INFO_BENIGN_OTP')).toBe(true);
      expect(result.findings.some((f) => f.ruleId === 'RULE_PHISH_OTP')).toBe(false);
      expect(result.headline).toContain('Verification Code');
    });
  });

  // Test B: Suspicious Credential Request
  describe('Test B: Suspicious Credential Request', () => {
    it('detects urgency, credential request, and suspension threat with high severity', () => {
      const input =
        'Your bank account will be suspended today. Verify your password and OTP using this link.';
      const result = runThreatAnalysis({
        type: 'message',
        messageText: input,
      });

      expect(result.score).toBeGreaterThanOrEqual(50);
      expect(result.tier).toMatch(/high|very_high/);
      expect(result.findings.some((f) => f.ruleId === 'RULE_PHISH_OTP')).toBe(true);
      expect(result.findings.some((f) => f.ruleId === 'RULE_PHISH_URGENCY')).toBe(true);
      expect(result.findings.some((f) => f.ruleId === 'RULE_PHISH_SUSP_LINK_REQUEST')).toBe(true);
      expect(result.recommendations.some((r) => r.id === 'REC_PHISH_KEEP_OTP_SECRET')).toBe(true);
    });
  });

  // Test C: Digital Arrest Pattern
  describe('Test C: Digital Arrest Pattern', () => {
    it('detects law-enforcement authority, arrest coercion, extortion, and secrecy demands', () => {
      const input =
        'We are calling from a law-enforcement office. You will be arrested today unless you transfer money immediately. Do not tell anyone.';
      const result = runThreatAnalysis({
        type: 'message',
        messageText: input,
      });

      expect(result.primaryCategory).toBe('digital_arrest');
      expect(result.findings.some((f) => f.ruleId === 'RULE_ARREST_AGENCY')).toBe(true);
      expect(result.findings.some((f) => f.ruleId === 'RULE_ARREST_COERCION')).toBe(true);
      expect(result.findings.some((f) => f.ruleId === 'RULE_ARREST_EXTORTION')).toBe(true);
      expect(result.findings.some((f) => f.ruleId === 'RULE_ARREST_ISOLATION')).toBe(true);

      // Compound multiplier should amplify score
      expect(result.contextMultiplier).toBe(1.2);
      expect(result.score).toBeGreaterThanOrEqual(75);
      expect(result.tier).toBe('very_high');

      // Recommendations should provide 1930 and disconnect guidance
      expect(result.recommendations.some((r) => r.id === 'REC_ARREST_DISCONNECT')).toBe(true);
      expect(result.recommendations.some((r) => r.id === 'REC_ARREST_CALL_1930')).toBe(true);
      expect(result.recommendations.some((r) => r.officialResource?.phone === '1930')).toBe(true);
    });
  });

  // Test D: Suspicious Financial Refund
  describe('Test D: Suspicious Financial Refund', () => {
    it('detects advance-fee refund scam pattern and advises independent verification', () => {
      const input =
        'Your refund is approved. Pay this processing fee immediately to receive your money.';
      const result = runThreatAnalysis({
        type: 'message',
        messageText: input,
      });

      expect(result.findings.some((f) => f.ruleId === 'RULE_FIN_ADVANCE_FEE')).toBe(true);
      expect(result.score).toBeGreaterThanOrEqual(35);
      expect(result.recommendations.some((r) => r.id === 'REC_FIN_NEVER_PAY_FEE')).toBe(true);
    });
  });

  // Test E: Lookalike-Domain Pattern
  describe('Test E: Lookalike-Domain Pattern', () => {
    it('identifies character substitution and typosquatting in hostname', () => {
      const url = 'https://amaz0n-portal.xyz/login';
      const result = runThreatAnalysis({
        type: 'url',
        url,
      });

      expect(result.findings.some((f) => f.ruleId === 'RULE_URL_LOOKALIKE')).toBe(true);
      expect(result.findings.some((f) => f.ruleId === 'RULE_URL_SUSP_TLD')).toBe(true);
      expect(result.urlAnalyses).toBeDefined();
      expect(result.urlAnalyses![0].parsedHostname).toBe('amaz0n-portal.xyz');
      expect(result.urlAnalyses![0].lookalikeDetected).toBeDefined();
      expect(result.urlAnalyses![0].lookalikeDetected?.brand).toBe('amazon');
    });

    it('identifies single-character typosquatting via Levenshtein distance', () => {
      const analysis = analyzeUrlStructure('https://paytmm.com/recharge');
      expect(analysis.parsedHostname).toBe('paytmm.com');
      expect(analysis.lookalikeDetected).toBeDefined();
      expect(analysis.lookalikeDetected?.brand).toBe('paytm');
    });
  });

  // Test F: Brand Name Only in URL Path
  describe('Test F: Brand Name Only in URL Path', () => {
    it('correctly parses hostname and flags brand in path misdirection without mistaking hostname', () => {
      const url = 'https://cloud-storage.com/sbi/verify';
      const result = runThreatAnalysis({
        type: 'url',
        url,
      });

      expect(result.urlAnalyses).toBeDefined();
      const analysis = result.urlAnalyses![0];
      // Hostname must be cloud-storage.com, NOT sbi
      expect(analysis.parsedHostname).toBe('cloud-storage.com');
      expect(analysis.brandInPath).toBeDefined();
      expect(analysis.brandInPath?.brand).toBe('sbi');
      expect(result.findings.some((f) => f.ruleId === 'RULE_URL_BRAND_IN_PATH')).toBe(true);
      // It should NOT claim lookalike domain since cloud-storage.com does not look like sbi
      expect(result.findings.some((f) => f.ruleId === 'RULE_URL_LOOKALIKE')).toBe(false);
    });
  });

  // Test G: Legitimate Financial Notification
  describe('Test G: Legitimate Financial Notification', () => {
    it('avoids unjustified high-risk classification on standard transaction alerts', () => {
      const input =
        'Your bank transaction was completed successfully. Contact the bank using its official number if you did not authorize it.';
      const result = runThreatAnalysis({
        type: 'message',
        messageText: input,
      });

      expect(result.score).toBe(0);
      expect(result.tier).toBe('low');
      expect(result.findings.some((f) => f.ruleId === 'INFO_BENIGN_TRANSACTION')).toBe(true);
      expect(result.findings.some((f) => f.severity === 'critical')).toBe(false);
    });
  });

  // Test H: Empty or Invalid Input
  describe('Test H: Empty or Invalid Input Handling', () => {
    it('handles empty string gracefully without throwing exceptions', () => {
      const result = runThreatAnalysis({
        type: 'message',
        messageText: '',
      });

      expect(result.score).toBe(0);
      expect(result.tier).toBe('low');
      expect(result.isInconclusive).toBe(true);
    });

    it('handles whitespace-only text gracefully', () => {
      const result = runThreatAnalysis({
        type: 'message',
        messageText: '     \n\t   ',
      });

      expect(result.score).toBe(0);
      expect(result.tier).toBe('low');
      expect(result.isInconclusive).toBe(true);
    });

    it('handles malformed URL without throwing exceptions', () => {
      const result = runThreatAnalysis({
        type: 'url',
        url: 'ht!tp://:::invalid-url',
      });

      expect(result.findings.some((f) => f.ruleId === 'RULE_URL_MALFORMED')).toBe(true);
      expect(result.score).toBeLessThanOrEqual(25);
    });

    it('handles very long inputs and repeated phrases without duplicate score inflation', () => {
      const repeated =
        'URGENT: Your account is suspended today at https://portal.xyz. Also verify immediately at https://backup-verify.xyz';
      const result = runThreatAnalysis({
        type: 'message',
        messageText: repeated,
      });

      expect(result.score).toBeLessThanOrEqual(100);
      expect(result.scoreBreakdown?.deduplicationSavings).toBeGreaterThan(0);
    });
  });

  // Test I: Scoring Consistency
  describe('Test I: Scoring Consistency & Determinism', () => {
    it('produces deterministic output for identical input', () => {
      const input = 'CBI Officer alert: Arrest warrant issued. Pay fine immediately to avoid detention.';
      const res1 = runThreatAnalysis({ type: 'message', messageText: input });
      const res2 = runThreatAnalysis({ type: 'message', messageText: input });

      expect(res1.score).toBe(res2.score);
      expect(res1.tier).toBe(res2.tier);
      expect(res1.findings.length).toBe(res2.findings.length);
      expect(res1.scoreBreakdown?.baseScore).toBe(res2.scoreBreakdown?.baseScore);
    });

    it('strictly clamps final score to 0-100 range', () => {
      const extremeThreat =
        'CBI Officer: Non-bailable arrest warrant issued. Assets seized. Stay on Skype video call. Do not tell anyone. Transfer funds to RBI escrow account immediately or face detention today. Enter OTP and bank details now at http://192.168.1.1:9999/sbi.xyz';
      const result = runThreatAnalysis({
        type: 'message',
        messageText: extremeThreat,
      });

      expect(result.score).toBe(100);
      expect(result.tier).toBe('very_high');
    });

    it('maps tiers consistently to defined thresholds', () => {
      // 0-24 Low
      const lowRes = runThreatAnalysis({ type: 'message', messageText: 'Hello this is a normal test message.' });
      expect(lowRes.score).toBeLessThan(25);
      expect(lowRes.tier).toBe('low');
    });
  });

  // Test J: Report Consistency
  describe('Test J: Report Consistency', () => {
    it('generates markdown report matching actual findings and score', () => {
      const input =
        'Under Enforcement Directorate orders, you must transfer funds to RBI verification account for temporary bond clearance.';
      const result = runThreatAnalysis({
        type: 'message',
        messageText: input,
      });

      const report = formatDetailedThreatReport(result);
      expect(report).toContain('CYBERSHIELD — THREAT TRIAGE & INCIDENT REPORT');
      expect(report).toContain(String(result.score));
      expect(report).toContain(result.tier.toUpperCase().replace('_', ' '));
      expect(report).toContain(result.findings[0].title);
      expect(report).toContain('1930');
      expect(report).toContain('cybercrime.gov.in');

      const plainText = formatAssessmentPlainText(result);
      expect(plainText).toContain('CYBERSHIELD THREAT TRIAGE SUMMARY');
      expect(plainText).toContain(String(result.score));
    });
  });

  // Test K: Existing Workflow Regression
  describe('Test K: Existing Workflow Regression', () => {
    it('supports mobile application metadata analysis without regressions', () => {
      const result = runThreatAnalysis({
        type: 'app',
        appMetadata: {
          appName: 'Quick Electricity Bill Update',
          installationSource: 'Direct APK Download / Web',
          permissions: ['BIND_ACCESSIBILITY_SERVICE', 'READ_SMS', 'RECEIVE_SMS'],
        },
      });

      expect(result.primaryCategory).toBe('app_metadata');
      expect(result.findings.some((f) => f.ruleId === 'RULE_APP_SOURCE')).toBe(true);
      expect(result.findings.some((f) => f.ruleId === 'RULE_APP_ACCESSIBILITY')).toBe(true);
      expect(result.findings.some((f) => f.ruleId === 'RULE_APP_SMS')).toBe(true);
      expect(result.score).toBeGreaterThanOrEqual(75);
      expect(result.tier).toBe('very_high');
      expect(result.recommendations.some((r) => r.id === 'REC_APP_UNINSTALL_APK')).toBe(true);
    });
  });

  // Test L: QR Code Payload Analysis
  describe('Test L: QR Code Payload Routing & Analysis', () => {
    it('routes decoded URL QR code to static URL analyzer without remote requests', () => {
      const result = runThreatAnalysis({
        type: 'qr',
        qrPayload: {
          rawContent: 'https://incometax.gov.in.refund-portal.top/login',
          detectedType: 'url',
          isUrl: true,
        },
      });

      expect(result.primaryCategory).toBe('url');
      expect(result.extractedUrls).toContain('https://incometax.gov.in.refund-portal.top/login');
      expect(result.urlAnalyses.length).toBe(1);
      expect(result.urlAnalyses[0].suspiciousTld).toBe('top');
      expect(result.score).toBeGreaterThanOrEqual(25);
    });

    it('identifies reverse charge UPI QR code traps and flags caution', () => {
      const result = runThreatAnalysis({
        type: 'qr',
        qrPayload: {
          rawContent: 'upi://pay?pa=refund-desk@okaxis&pn=TaxRefund&am=5000&cu=INR',
          detectedType: 'upi',
          isUrl: false,
        },
      });

      expect(result.primaryCategory).toBe('financial_fraud');
      expect(result.findings.some((f) => f.ruleId === 'INFO_QR_UPI_PAYMENT')).toBe(true);
      expect(result.recommendations.length).toBeGreaterThan(0);
    });
  });

  // Test M: Client-Side PII Redaction
  describe('Test M: Client-Side Privacy Redaction Engine', () => {
    it('accurately masks OTPs, phone numbers, emails, cards, PAN, and Aadhaar', () => {
      const sensitiveText =
        'Your OTP is 894210 for transaction of INR 10,000 using card 4111-2222-3333-4444. Contact officer at +91 9876543210 or email fraud@fake-bank.com. Aadhaar: 1234 5678 9012 and PAN ABCDE1234F. Password: secretPassword123';

      const redaction = redactSensitiveText(sensitiveText);

      expect(redaction.totalRedactions).toBeGreaterThanOrEqual(6);
      expect(redaction.redactedText).toContain('[REDACTED_OTP]');
      expect(redaction.redactedText).toContain('[REDACTED_CARD_NUMBER]');
      expect(redaction.redactedText).toContain('[REDACTED_PHONE]');
      expect(redaction.redactedText).toContain('[REDACTED_EMAIL]');
      expect(redaction.redactedText).toContain('[REDACTED_AADHAAR]');
      expect(redaction.redactedText).toContain('[REDACTED_PAN]');
      expect(redaction.redactedText).toContain('[REDACTED_SECRET]');

      // Raw secrets should not leak
      expect(redaction.redactedText).not.toContain('894210');
      expect(redaction.redactedText).not.toContain('4111-2222-3333-4444');
      expect(redaction.redactedText).not.toContain('secretPassword123');
    });
  });
});
