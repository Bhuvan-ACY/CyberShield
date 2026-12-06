import { describe, it, expect } from 'vitest';
import {
  runThreatAnalysis,
  analyzeUrlStructure,
  extractWebsiteSnapshotFromHtml,
  analyzeWebsiteContent,
  combineUrlAndWebsiteAssessments,
  createEmptyWebsiteContentResult,
} from '../../src/engine';

describe('Two-Layer URL + Website Content Scoring & Deduplication', () => {
  it('1. scores benign URL + benign content as Low Risk (0)', () => {
    const url = 'https://docs.example.org/guide';
    const urlRes = runThreatAnalysis({ type: 'url', url });
    const ext = extractWebsiteSnapshotFromHtml({
      html: '<html><head><title>Guide</title></head><body><h1>Docs</h1><p>Read documentation safely.</p></body></html>',
      submittedUrl: url,
      normalizedUrl: url,
      finalUrl: url,
      httpStatus: 200,
      contentType: 'text/html',
      redirectChain: [url],
    });
    const contentRes = analyzeWebsiteContent(ext, analyzeUrlStructure(url));
    const combined = combineUrlAndWebsiteAssessments(urlRes, contentRes);

    expect(combined.assessmentMode).toBe('complete_assessment');
    expect(combined.combinedResult.score).toBe(0);
    expect(combined.combinedResult.tier).toBe('low');
  });

  it('2. preserves suspicious URL score when retrieved webpage content is benign', () => {
    const url = 'http://192.168.50.10:9090/portal';
    const urlRes = runThreatAnalysis({ type: 'url', url });
    const ext = extractWebsiteSnapshotFromHtml({
      html: '<html><head><title>Status</title></head><body><p>Service online.</p></body></html>',
      submittedUrl: url,
      normalizedUrl: url,
      finalUrl: url,
      httpStatus: 200,
      contentType: 'text/html',
      redirectChain: [url],
    });
    const contentRes = analyzeWebsiteContent(ext, analyzeUrlStructure(url));
    const combined = combineUrlAndWebsiteAssessments(urlRes, contentRes);

    expect(urlRes.score).toBe(50);
    expect(contentRes.contentScore).toBe(0);
    expect(combined.combinedResult.score).toBe(50);
    expect(combined.combinedResult.tier).toBe('high');
  });

  it('3. flags normal-looking URL when webpage content is deceptive phishing', () => {
    const url = 'https://hosted-page.example.org/forms/2026';
    const urlRes = runThreatAnalysis({ type: 'url', url });
    const ext = extractWebsiteSnapshotFromHtml({
      html: `
        <html>
          <head><title>SBI Account Blocked Today</title></head>
          <body>
            <p>URGENT: Update your PAN card immediately or your account will be blocked today. Share your 6-digit OTP.</p>
            <form action="/collect"><input type="password" name="pwd" /></form>
          </body>
        </html>
      `,
      submittedUrl: url,
      normalizedUrl: url,
      finalUrl: url,
      httpStatus: 200,
      contentType: 'text/html',
      redirectChain: [url],
    });
    const contentRes = analyzeWebsiteContent(ext, analyzeUrlStructure(url));
    const combined = combineUrlAndWebsiteAssessments(urlRes, contentRes);

    expect(urlRes.score).toBe(0);
    expect(contentRes.contentScore).toBeGreaterThanOrEqual(75);
    expect(combined.combinedResult.score).toBeGreaterThanOrEqual(75);
    expect(combined.combinedResult.tier).toBe('very_high');
  });

  it('4. amplifies multi-layer risk cleanly when both URL and content show threats', () => {
    const url = 'https://amaz0n-support.top/verify';
    const urlRes = runThreatAnalysis({ type: 'url', url });
    const ext = extractWebsiteSnapshotFromHtml({
      html: `
        <html>
          <head><title>Amazon Account Security Alert</title></head>
          <body>
            <p>Your account will be suspended today. Verify your password and OTP immediately.</p>
            <form action="/submit"><input type="password" name="password" /></form>
          </body>
        </html>
      `,
      submittedUrl: url,
      normalizedUrl: url,
      finalUrl: url,
      httpStatus: 200,
      contentType: 'text/html',
      redirectChain: [url],
    });
    const contentRes = analyzeWebsiteContent(ext, analyzeUrlStructure(url));
    const combined = combineUrlAndWebsiteAssessments(urlRes, contentRes);

    expect(combined.combinedResult.contextMultiplier).toBe(1.15);
    expect(combined.combinedResult.score).toBeLessThanOrEqual(100);
    expect(combined.combinedResult.tier).toBe('very_high');
  });

  it('5 & 6. failed or blocked retrieval NEVER increases risk score and preserves URL parsing verdict', () => {
    const benignUrlRes = runThreatAnalysis({ type: 'url', url: 'https://example.com/' });

    const failedContent = createEmptyWebsiteContentResult(
      'failed',
      'CONNECTION_TIMEOUT',
      'Request timed out.'
    );
    const failedCombined = combineUrlAndWebsiteAssessments(benignUrlRes, failedContent);
    expect(failedCombined.combinedResult.score).toBe(0);
    expect(failedCombined.combinedResult.websiteAnalysis?.status).toBe('failed');

    const blockedContent = createEmptyWebsiteContentResult(
      'blocked_by_policy',
      'RESTRICTED_DESTINATION',
      'Private network blocked.'
    );
    const blockedCombined = combineUrlAndWebsiteAssessments(benignUrlRes, blockedContent);
    expect(blockedCombined.combinedResult.score).toBe(0);
    expect(blockedCombined.combinedResult.websiteAnalysis?.status).toBe('blocked_by_policy');
  });

  it('7. handles partial retrieval cleanly while evaluating available metadata', () => {
    const url = 'https://sbi-portal-check.top/';
    const urlRes = runThreatAnalysis({ type: 'url', url });
    const ext = extractWebsiteSnapshotFromHtml({
      html: '<html><head><title>SBI YONO Verification</title></head><body><script>/* SPA */</script></body></html>',
      submittedUrl: url,
      normalizedUrl: url,
      finalUrl: url,
      httpStatus: 200,
      contentType: 'text/html',
      redirectChain: [url],
    });
    expect(ext.status).toBe('partially_completed');

    const contentRes = analyzeWebsiteContent(ext, analyzeUrlStructure(url));
    const combined = combineUrlAndWebsiteAssessments(urlRes, contentRes);
    expect(combined.assessmentMode).toBe('complete_assessment');
    expect(combined.combinedResult.websiteAnalysis?.status).toBe('partially_completed');
    expect(combined.combinedResult.score).toBeGreaterThanOrEqual(50);
  });

  it('8. deduplicates overlapping evidence across URL and content modules without double-counting', () => {
    const url = 'https://sbi-verify.top/kyc';
    const urlRes = runThreatAnalysis({ type: 'url', url });
    // Both URL (RULE_URL_LOOKALIKE, dedupeGroup: 'brand_spoof_sbi', weight 35)
    // and Content (RULE_CONTENT_BRAND_MISMATCH_SBI, dedupeGroup: 'brand_spoof_sbi', weight 35)
    // AND Content RULE_CONTENT_PHISH_OTP (35) + RULE_CONTENT_SENSITIVE_COLLECTOR (35) share dedupeGroup 'phish_otp_harvest'
    const ext = extractWebsiteSnapshotFromHtml({
      html: `
        <html>
          <head><title>SBI NetBanking KYC Update</title></head>
          <body>
            <p>Enter your 6-digit OTP to verify and unblock SBI netbanking.</p>
            <form action="/otp"><input type="text" name="otp" /></form>
          </body>
        </html>
      `,
      submittedUrl: url,
      normalizedUrl: url,
      finalUrl: url,
      httpStatus: 200,
      contentType: 'text/html',
      redirectChain: [url],
    });
    const contentRes = analyzeWebsiteContent(ext, analyzeUrlStructure(url));
    const combined = combineUrlAndWebsiteAssessments(urlRes, contentRes);

    const brandMatches = combined.combinedResult.findings.filter(
      (f) => f.dedupeGroup === 'brand_spoof_sbi'
    );
    const otpMatches = combined.combinedResult.findings.filter(
      (f) => f.dedupeGroup === 'phish_otp_harvest'
    );

    expect(brandMatches).toHaveLength(1);
    expect(otpMatches).toHaveLength(1);
    expect(combined.combinedResult.scoreBreakdown.deduplicationSavings).toBeGreaterThan(0);
  });
});
