import { describe, it, expect, vi, afterEach } from 'vitest';
import { runThreatAnalysis, analyzeUrlStructure } from '../../src/engine';

describe('Passive URL Structure Analysis (Zero-Network Layer 1)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('never executes fetch or contacts remote servers during passive analysis', () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);

    const result = runThreatAnalysis({
      type: 'url',
      url: 'https://sbi-kyc-update.top/auth?redirect=https://evil.com',
    });

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(result.urlAnalyses).toHaveLength(1);
    expect(result.score).toBeGreaterThanOrEqual(50);
  });

  it('1. classifies a normal HTTPS URL cleanly as Low Risk and not inconclusive', () => {
    const result = runThreatAnalysis({
      type: 'url',
      url: 'https://www.sbi.co.in/web/personal-banking',
    });

    expect(result.isInconclusive).toBe(false);
    expect(result.score).toBe(0);
    expect(result.tier).toBe('low');
    expect(result.urlAnalyses[0].parsingStatus).toBe('valid');
    expect(result.urlAnalyses[0].parsedHostname).toBe('www.sbi.co.in');
    expect(result.urlAnalyses[0].registeredDomain).toBe('sbi.co.in');
  });

  it('2. flags malformed URLs cleanly without throwing exceptions', () => {
    const result = runThreatAnalysis({
      type: 'url',
      url: 'ht!tp://:::not-valid-url',
    });

    expect(result.urlAnalyses[0].parsingStatus).toBe('malformed');
    expect(result.findings.some((f) => f.ruleId === 'RULE_URL_MALFORMED')).toBe(true);
  });

  it('3. detects both IPv4 and IPv6 literal hostnames', () => {
    const ipv4Res = runThreatAnalysis({
      type: 'url',
      url: 'http://192.168.1.50/netbanking',
    });
    expect(ipv4Res.urlAnalyses[0].isIpAddress).toBe(true);
    expect(ipv4Res.findings.some((f) => f.ruleId === 'RULE_URL_IP_HOST')).toBe(true);

    const ipv6Res = runThreatAnalysis({
      type: 'url',
      url: 'http://[2001:db8::1]/login',
    });
    expect(ipv6Res.urlAnalyses[0].isIpv6Address).toBe(true);
    expect(ipv6Res.urlAnalyses[0].isIpAddress).toBe(true);
    expect(ipv6Res.findings.some((f) => f.ruleId === 'RULE_URL_IP_HOST')).toBe(true);
  });

  it('4. detects excessive suspicious subdomain nesting', () => {
    const analysis = analyzeUrlStructure(
      'https://secure.login.account.verify.example.com/auth'
    );
    expect(analysis.hasExcessiveSubdomains).toBe(true);
    expect(analysis.subdomainDepth).toBe(4);
    expect(analysis.registeredDomain).toBe('example.com');

    const res = runThreatAnalysis({
      type: 'url',
      url: 'https://secure.login.account.verify.example.com/auth',
    });
    expect(res.findings.some((f) => f.ruleId === 'RULE_URL_SUBDOMAINS')).toBe(true);
  });

  it('5. detects lookalike domains, typosquatting, and Punycode IDNs', () => {
    const typosquat = runThreatAnalysis({
      type: 'url',
      url: 'https://hdfcc.com/netbanking',
    });
    expect(typosquat.findings.some((f) => f.ruleId === 'RULE_URL_LOOKALIKE')).toBe(true);

    const punycode = runThreatAnalysis({
      type: 'url',
      url: 'https://xn--bcher-kva.example/login',
    });
    expect(punycode.urlAnalyses[0].hasPunycode).toBe(true);
    expect(punycode.findings.some((f) => f.ruleId === 'RULE_URL_PUNYCODE')).toBe(true);
  });

  it('6. detects suspicious high-abuse TLDs', () => {
    const result = runThreatAnalysis({
      type: 'url',
      url: 'https://account-portal.top/kyc',
    });
    expect(result.urlAnalyses[0].suspiciousTld).toBe('top');
    expect(result.findings.some((f) => f.ruleId === 'RULE_URL_SUSP_TLD')).toBe(true);
  });

  it('7. detects obfuscated and double URL encoding patterns', () => {
    const result = runThreatAnalysis({
      type: 'url',
      url: 'https://example.com/redirect?to=https%253A%252F%252Fevil.top',
    });
    expect(result.urlAnalyses[0].hasObfuscatedEncoding).toBe(true);
    expect(result.findings.some((f) => f.ruleId === 'RULE_URL_OBFUSCATION')).toBe(true);
  });

  it('8. extracts suspicious query parameters and external redirect query targets', () => {
    const result = runThreatAnalysis({
      type: 'url',
      url: 'https://portal.example.com/sso?next=https://evil-collector.top/steal&kyc_token=abc',
    });
    expect(result.urlAnalyses[0].redirectParams?.length).toBeGreaterThan(0);
    expect(result.urlAnalyses[0].suspiciousQueryParams?.length).toBeGreaterThan(0);
    expect(result.findings.some((f) => f.ruleId === 'RULE_URL_REDIRECT_PARAM')).toBe(true);
  });

  it('9. detects misleading @ credential syntax separators and unsafe schemes', () => {
    const atResult = runThreatAnalysis({
      type: 'url',
      url: 'https://sbi.co.in@attacker-host.com/login',
    });
    expect(atResult.urlAnalyses[0].hasAuthSyntax).toBe(true);
    expect(atResult.findings.some((f) => f.ruleId === 'RULE_URL_EMBED_AUTH')).toBe(true);

    const jsScheme = runThreatAnalysis({
      type: 'url',
      url: 'javascript:alert(document.cookie)',
    });
    expect(jsScheme.urlAnalyses[0].parsingStatus).toBe('unsupported_protocol');
    expect(jsScheme.findings.some((f) => f.ruleId === 'RULE_URL_UNSUPPORTED_PROTOCOL')).toBe(true);
  });
});
