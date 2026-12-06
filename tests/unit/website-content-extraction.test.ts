import { describe, it, expect } from 'vitest';
import {
  extractWebsiteSnapshotFromHtml,
  analyzeWebsiteContent,
  analyzeUrlStructure,
} from '../../src/engine';

function buildInput(html: string, url = 'https://example.com/') {
  return {
    html,
    submittedUrl: url,
    normalizedUrl: url,
    finalUrl: url,
    httpStatus: 200,
    contentType: 'text/html',
    redirectChain: [url],
  };
}

describe('Static HTML Extraction & Content-Based Threat Detection', () => {
  it('1. extracts informational webpage cleanly as Low Risk', () => {
    const html = `
      <html lang="en">
        <head>
          <title>Acme Open Documentation</title>
          <meta name="description" content="Official reference guide for developers." />
          <meta property="og:site_name" content="Acme Docs" />
        </head>
        <body>
          <h1>Getting Started</h1>
          <p>Welcome to the public documentation portal. Browse API modules below.</p>
          <a href="/guides/setup">Setup Guide</a>
        </body>
      </html>
    `;
    const extraction = extractWebsiteSnapshotFromHtml(buildInput(html, 'https://docs.acme.org/'));
    const result = analyzeWebsiteContent(extraction, analyzeUrlStructure('https://docs.acme.org/'));

    expect(extraction.status).toBe('completed');
    expect(extraction.metadata?.title).toBe('Acme Open Documentation');
    expect(extraction.metadata?.language).toBe('en');
    expect(extraction.content?.headings).toContain('Getting Started');
    expect(result.contentScore).toBe(0);
    expect(result.contentTier).toBe('low');
  });

  it('2. does NOT assign high risk solely because a legitimate HTTPS login page requests a password', () => {
    const html = `
      <html>
        <head><title>Sign in to Example Portal</title></head>
        <body>
          <h1>Account Sign In</h1>
          <form action="/session" method="post">
            <label for="email">Email Address</label>
            <input id="email" name="email" type="email" />
            <label for="pwd">Password</label>
            <input id="pwd" name="password" type="password" />
            <button type="submit">Sign In</button>
          </form>
        </body>
      </html>
    `;
    const url = 'https://accounts.example.org/signin';
    const extraction = extractWebsiteSnapshotFromHtml(buildInput(html, url));
    const result = analyzeWebsiteContent(extraction, analyzeUrlStructure(url));

    expect(extraction.passwordFieldCount).toBe(1);
    expect(result.contentScore).toBe(0);
    expect(result.contentTier).toBe('low');
    expect(result.findings.some((f) => f.ruleId === 'INFO_CONTENT_LOGIN_FORM')).toBe(true);
    expect(result.findings.some((f) => f.ruleId === 'RULE_CONTENT_CREDENTIAL_HARVEST')).toBe(false);
  });

  it('3. flags suspicious login page combining lookalike domain, brand impersonation, and cross-origin form POST', () => {
    const html = `
      <html>
        <head><title>HDFC Bank NetBanking Login Verification</title></head>
        <body>
          <h1>Urgent KYC Verification Required</h1>
          <p>Your account will be suspended today unless you update your credentials immediately.</p>
          <form action="https://collector-drop.xyz/steal" method="post">
            <input type="text" name="customer_id" placeholder="Customer ID" />
            <input type="password" name="password" placeholder="NetBanking Password" />
            <button type="submit">Verify Account</button>
          </form>
        </body>
      </html>
    `;
    const url = 'https://hdfc-secure-login.top/netbanking';
    const extraction = extractWebsiteSnapshotFromHtml(buildInput(html, url));
    const result = analyzeWebsiteContent(extraction, analyzeUrlStructure(url));

    expect(extraction.forms[0].isCrossOriginAction).toBe(true);
    expect(result.findings.some((f) => f.ruleId === 'RULE_CONTENT_CROSS_ORIGIN_FORM')).toBe(true);
    expect(result.findings.some((f) => f.ruleId === 'RULE_CONTENT_CREDENTIAL_HARVEST')).toBe(true);
    expect(result.findings.some((f) => f.ruleId.startsWith('RULE_CONTENT_BRAND_MISMATCH_'))).toBe(true);
    expect(result.contentScore).toBeGreaterThanOrEqual(75);
    expect(result.contentTier).toBe('very_high');
  });

  it('4. detects OTP solicitation in page forms and copy', () => {
    const html = `
      <html>
        <head><title>Verify Security Code</title></head>
        <body>
          <p>Enter your 6-digit OTP and password to confirm your verification today.</p>
          <form action="/verify" method="post">
            <label for="otp">6-Digit OTP Code</label>
            <input id="otp" name="otp_code" type="text" />
            <input type="password" name="pwd" />
          </form>
        </body>
      </html>
    `;
    const url = 'https://bank-verify-session.top/otp';
    const extraction = extractWebsiteSnapshotFromHtml(buildInput(html, url));
    const result = analyzeWebsiteContent(extraction, analyzeUrlStructure(url));

    expect(extraction.sensitiveFieldCount).toBeGreaterThanOrEqual(2);
    expect(
      result.findings.some(
        (f) => f.ruleId === 'RULE_CONTENT_PHISH_OTP' || f.ruleId === 'RULE_CONTENT_SENSITIVE_COLLECTOR'
      )
    ).toBe(true);
    expect(result.contentScore).toBeGreaterThanOrEqual(50);
  });

  it('5. detects payment demands and advance-fee fraud copy', () => {
    const html = `
      <html>
        <head><title>Tax Refund Approval</title></head>
        <body>
          <h1>Your refund is approved</h1>
          <p>Pay this processing fee immediately to receive your INR 45,000 refund payout.</p>
        </body>
      </html>
    `;
    const extraction = extractWebsiteSnapshotFromHtml(buildInput(html, 'https://refund-claim.xyz/'));
    const result = analyzeWebsiteContent(extraction, analyzeUrlStructure('https://refund-claim.xyz/'));

    expect(result.findings.some((f) => f.ruleId === 'RULE_CONTENT_FIN_ADVANCE_FEE')).toBe(true);
    expect(result.contentScore).toBeGreaterThanOrEqual(35);
  });

  it('6. detects digital-arrest scam extortion language inside retrieved HTML', () => {
    const html = `
      <html>
        <head><title>Central Bureau of Investigation Urgent Summons</title></head>
        <body>
          <h1>CBI Warrant Notice</h1>
          <p>An arrest warrant is issued against you. Join WhatsApp video call immediately and do not tell family. Transfer funds to RBI verification account for temporary bond.</p>
        </body>
      </html>
    `;
    const extraction = extractWebsiteSnapshotFromHtml(buildInput(html, 'https://cyber-notice.top/case'));
    const result = analyzeWebsiteContent(extraction, analyzeUrlStructure('https://cyber-notice.top/case'));

    expect(result.findings.some((f) => f.ruleId === 'RULE_CONTENT_ARREST_AGENCY')).toBe(true);
    expect(result.findings.some((f) => f.ruleId === 'RULE_CONTENT_ARREST_ISOLATION')).toBe(true);
    expect(result.findings.some((f) => f.ruleId === 'RULE_CONTENT_ARREST_EXTORTION')).toBe(true);
    expect(result.contentScore).toBeGreaterThanOrEqual(75);
    expect(result.contentTier).toBe('very_high');
  });

  it('7. flags misleading brand portal headers while avoiding naive false positives on benign news mentions', () => {
    const spoofingHtml = `
      <html>
        <head><title>State Bank of India - Official KYC Portal</title></head>
        <body><form><input type="password" name="pwd" /></form></body>
      </html>
    `;
    const spoofExt = extractWebsiteSnapshotFromHtml(buildInput(spoofingHtml, 'https://random-host.com/kyc'));
    const spoofRes = analyzeWebsiteContent(spoofExt);
    expect(spoofRes.findings.some((f) => f.ruleId === 'RULE_CONTENT_BRAND_MISMATCH_SBI')).toBe(true);

    const benignArticleHtml = `
      <html>
        <head><title>Quarterly Banking Technology Review</title></head>
        <body>
          <p>News report: Analysts noted that State Bank of India and HDFC Bank upgraded mobile apps this quarter.</p>
        </body>
      </html>
    `;
    const articleExt = extractWebsiteSnapshotFromHtml(buildInput(benignArticleHtml, 'https://fintech-journal.org/review'));
    const articleRes = analyzeWebsiteContent(articleExt);
    expect(articleRes.contentScore).toBe(0);
    expect(articleRes.contentTier).toBe('low');
  });

  it('8. summarizes external links and flags suspicious outbound destinations without fetching them', () => {
    const html = `
      <html>
        <body>
          <a href="/privacy">Privacy Policy</a>
          <a href="https://partner.org/docs">Partner Docs</a>
          <a href="http://192.168.1.10/dropper.apk">Download Update</a>
          <a href="https://sbi-kyc.top/login">Continue Verification</a>
          <a href="javascript:stealToken()">Verify Now</a>
        </body>
      </html>
    `;
    const extraction = extractWebsiteSnapshotFromHtml(buildInput(html, 'https://portal.example.com/'));
    const result = analyzeWebsiteContent(extraction);

    expect(extraction.externalLinkCount).toBe(3);
    expect(result.findings.some((f) => f.ruleId === 'RULE_CONTENT_SUSPICIOUS_EXTERNAL_LINKS')).toBe(true);
    expect(result.findings.some((f) => f.ruleId === 'RULE_CONTENT_UNSAFE_LINK_SCHEME')).toBe(true);
  });

  it('9 & 10. handles empty or malformed HTML gracefully without crashing', () => {
    const emptyExt = extractWebsiteSnapshotFromHtml(buildInput('', 'https://example.com/'));
    expect(emptyExt.status).toBe('partially_completed');

    const malformedHtml = '<html><head><title>Broken</title></head><body><div><p>Unclosed paragraph<b>bold</form';
    const malformedExt = extractWebsiteSnapshotFromHtml(buildInput(malformedHtml, 'https://example.com/'));
    expect(malformedExt.metadata?.title).toBe('Broken');
    expect(malformedExt.content?.mainVisibleText).toContain('Unclosed paragraph');
  });

  it('11. strips scripts, styles, iframes, and never executes inline event handlers', () => {
    let executed = false;
    (globalThis as unknown as { __xssProbe?: () => void }).__xssProbe = () => {
      executed = true;
    };

    const html = `
      <html>
        <head>
          <title>Clean Title</title>
          <script>globalThis.__xssProbe && globalThis.__xssProbe(); var hiddenSecret = 1;</script>
          <style>.secret { display: none; }</style>
        </head>
        <body onload="globalThis.__xssProbe && globalThis.__xssProbe()">
          <iframe src="https://evil.top/embed"></iframe>
          <button onclick="globalThis.__xssProbe()">Continue</button>
          <p>Visible content only &amp; safe text.</p>
        </body>
      </html>
    `;

    const extraction = extractWebsiteSnapshotFromHtml(buildInput(html, 'https://example.com/'));
    expect(executed).toBe(false);
    expect(extraction.content?.mainVisibleText).not.toContain('hiddenSecret');
    expect(extraction.content?.mainVisibleText).not.toContain('__xssProbe');
    expect(extraction.content?.mainVisibleText).toContain('Visible content only & safe text.');

    delete (globalThis as unknown as { __xssProbe?: () => void }).__xssProbe;
  });
});
