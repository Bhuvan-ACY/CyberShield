import { describe, it, expect, vi } from 'vitest';
import {
  DnsResolver,
  SafeHttpTransport,
  safeRetrieveWebsiteHtml,
  MAX_RESPONSE_BYTES,
} from '../../src/engine/website/security';

function makeStaticDns(map: Record<string, string[]>): DnsResolver {
  return {
    async resolve(hostname: string) {
      if (!(hostname in map)) {
        throw new Error('NXDOMAIN');
      }
      return { addresses: map[hostname] };
    },
  };
}

describe('Website Retrieval SSRF, DNS, Redirect, and Resource Security', () => {
  it('1. permits and retrieves a valid public HTML URL', async () => {
    const fetchSpy = vi.fn(async () => ({
      status: 200,
      headers: { 'content-type': 'text/html; charset=utf-8' },
      body: '<html><head><title>Example Domain</title></head><body><h1>Hello</h1></body></html>',
      byteLength: 81,
      remoteIp: '93.184.216.34',
      transportMode: 'ip_pinned_socket' as const,
    }));

    const result = await safeRetrieveWebsiteHtml('https://example.com/page', {
      dnsResolver: makeStaticDns({ 'example.com': ['93.184.216.34'] }),
      transport: { supportsIpPinning: true, fetch: fetchSpy },
    });

    expect(result.ok).toBe(true);
    expect(result.status).toBe('completed');
    expect(result.httpStatus).toBe(200);
    expect(result.resolvedIp).toBe('93.184.216.34');
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it('2. blocks localhost and *.localhost destinations before connecting', async () => {
    const fetchSpy = vi.fn();
    const transport: SafeHttpTransport = { supportsIpPinning: true, fetch: fetchSpy };
    const dns = makeStaticDns({});

    for (const target of ['http://localhost/admin', 'https://api.localhost/keys', 'http://localhost.localdomain']) {
      const res = await safeRetrieveWebsiteHtml(target, { dnsResolver: dns, transport });
      expect(res.ok).toBe(false);
      expect(res.status).toBe('blocked_by_policy');
      expect(res.errorCode).toBe('RESTRICTED_DESTINATION');
    }
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('3. blocks loopback IPv4 addresses including decimal/hex obfuscated forms', async () => {
    const fetchSpy = vi.fn();
    const transport: SafeHttpTransport = { supportsIpPinning: true, fetch: fetchSpy };
    const dns = makeStaticDns({});

    for (const target of [
      'http://127.0.0.1/',
      'http://127.0.0.42/',
      'http://2130706433/',
      'http://0x7f000001/',
      'http://0177.0.0.1/',
    ]) {
      const res = await safeRetrieveWebsiteHtml(target, { dnsResolver: dns, transport });
      expect(res.ok).toBe(false);
      expect(res.status).toBe('blocked_by_policy');
      expect(res.errorCode).toBe('RESTRICTED_DESTINATION');
    }
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('4. blocks private RFC 1918 and internal IPv4 ranges', async () => {
    const fetchSpy = vi.fn();
    const transport: SafeHttpTransport = { supportsIpPinning: true, fetch: fetchSpy };
    const dns = makeStaticDns({});

    for (const ip of ['10.0.0.1', '172.16.5.4', '172.31.255.10', '192.168.1.1', '0.0.0.0']) {
      const res = await safeRetrieveWebsiteHtml(`http://${ip}/`, { dnsResolver: dns, transport });
      expect(res.ok).toBe(false);
      expect(res.status).toBe('blocked_by_policy');
      expect(res.errorCode).toBe('RESTRICTED_DESTINATION');
    }
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('5. blocks loopback, ULA, and IPv4-mapped IPv6 addresses', async () => {
    const fetchSpy = vi.fn();
    const transport: SafeHttpTransport = { supportsIpPinning: true, fetch: fetchSpy };
    const dns = makeStaticDns({});

    for (const ip6 of ['[::1]', '[fc00::1]', '[fd12:3456:789a::1]', '[::ffff:127.0.0.1]', '[::]']) {
      const res = await safeRetrieveWebsiteHtml(`http://${ip6}/`, { dnsResolver: dns, transport });
      expect(res.ok).toBe(false);
      expect(res.status).toBe('blocked_by_policy');
      expect(res.errorCode).toBe('RESTRICTED_DESTINATION');
    }
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('6. blocks link-local IPv4 and IPv6 addresses', async () => {
    const fetchSpy = vi.fn();
    const transport: SafeHttpTransport = { supportsIpPinning: true, fetch: fetchSpy };
    const dns = makeStaticDns({});

    for (const target of ['http://169.254.10.20/', 'http://[fe80::1]/']) {
      const res = await safeRetrieveWebsiteHtml(target, { dnsResolver: dns, transport });
      expect(res.ok).toBe(false);
      expect(res.status).toBe('blocked_by_policy');
      expect(res.errorCode).toBe('RESTRICTED_DESTINATION');
    }
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('7. blocks cloud metadata endpoints across AWS, GCP, Azure, and Alibaba ranges', async () => {
    const fetchSpy = vi.fn();
    const transport: SafeHttpTransport = { supportsIpPinning: true, fetch: fetchSpy };
    const dns = makeStaticDns({ 'alias-to-metadata.com': ['169.254.169.254'] });

    for (const target of [
      'http://169.254.169.254/latest/meta-data/',
      'http://metadata.google.internal/computeMetadata/v1/',
      'http://[fd00:ec2::254]/latest/meta-data/',
      'http://100.100.100.200/latest/meta-data/',
      'https://alias-to-metadata.com/',
    ]) {
      const res = await safeRetrieveWebsiteHtml(target, { dnsResolver: dns, transport });
      expect(res.ok).toBe(false);
      expect(res.status).toBe('blocked_by_policy');
    }
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('8. handles DNS resolution failure safely without calling transport', async () => {
    const fetchSpy = vi.fn();
    const res = await safeRetrieveWebsiteHtml('https://nonexistent.invalid-domain.example/', {
      dnsResolver: makeStaticDns({}),
      transport: { supportsIpPinning: true, fetch: fetchSpy },
    });

    expect(res.ok).toBe(false);
    expect(res.status).toBe('failed');
    expect(res.errorCode).toBe('DNS_RESOLUTION_FAILED');
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('9. blocks redirects targeting private IP addresses or internal hostnames', async () => {
    const fetchSpy = vi.fn(async () => ({
      status: 302,
      headers: { location: 'http://127.0.0.1/secret-panel' },
      body: '',
      byteLength: 0,
      remoteIp: '93.184.216.34',
      transportMode: 'ip_pinned_socket' as const,
    }));

    const res = await safeRetrieveWebsiteHtml('https://public-redirector.example.com/', {
      dnsResolver: makeStaticDns({ 'public-redirector.example.com': ['93.184.216.34'] }),
      transport: { supportsIpPinning: true, fetch: fetchSpy },
    });

    expect(res.ok).toBe(false);
    expect(res.status).toBe('blocked_by_policy');
    expect(res.errorCode).toBe('REDIRECT_BLOCKED');
    expect(fetchSpy).toHaveBeenCalledTimes(1); // Never reached 127.0.0.1!
  });

  it('10. enforces maximum redirect limit cleanly', async () => {
    let hop = 0;
    const fetchSpy = vi.fn(async () => {
      hop += 1;
      return {
        status: 302,
        headers: { location: `https://example.com/hop-${hop}` },
        body: '',
        byteLength: 0,
        remoteIp: '93.184.216.34',
        transportMode: 'ip_pinned_socket' as const,
      };
    });

    const res = await safeRetrieveWebsiteHtml('https://example.com/start', {
      dnsResolver: makeStaticDns({ 'example.com': ['93.184.216.34'] }),
      transport: { supportsIpPinning: true, fetch: fetchSpy },
      maxRedirects: 3,
    });

    expect(res.ok).toBe(false);
    expect(res.status).toBe('blocked_by_policy');
    expect(res.errorCode).toBe('REDIRECT_LIMIT_EXCEEDED');
    expect(fetchSpy).toHaveBeenCalledTimes(4); // initial + 3 hops max
  });

  it('11. rejects unsupported URI protocols', async () => {
    const fetchSpy = vi.fn();
    const transport: SafeHttpTransport = { supportsIpPinning: true, fetch: fetchSpy };
    const dns = makeStaticDns({});

    for (const target of ['file:///etc/passwd', 'ftp://example.com/file', 'gopher://example.com:70', 'javascript:alert(1)']) {
      const res = await safeRetrieveWebsiteHtml(target, { dnsResolver: dns, transport });
      expect(res.ok).toBe(false);
      expect(res.status).toBe('blocked_by_policy');
      expect(res.errorCode).toBe('UNSUPPORTED_PROTOCOL');
    }
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('12. rejects non-standard HTTP/HTTPS ports', async () => {
    const fetchSpy = vi.fn();
    const transport: SafeHttpTransport = { supportsIpPinning: true, fetch: fetchSpy };
    const dns = makeStaticDns({ 'example.com': ['93.184.216.34'] });

    for (const target of ['https://example.com:8443/', 'http://example.com:8080/', 'https://example.com:22/']) {
      const res = await safeRetrieveWebsiteHtml(target, { dnsResolver: dns, transport });
      expect(res.ok).toBe(false);
      expect(res.status).toBe('blocked_by_policy');
      expect(res.errorCode).toBe('UNSUPPORTED_PORT');
    }
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('13. rejects oversized responses exceeding MAX_RESPONSE_BYTES', async () => {
    const fetchSpy = vi.fn(async () => ({
      status: 200,
      headers: { 'content-type': 'text/html' },
      body: '<html></html>',
      byteLength: MAX_RESPONSE_BYTES + 1024,
      remoteIp: '93.184.216.34',
      transportMode: 'ip_pinned_socket' as const,
    }));

    const res = await safeRetrieveWebsiteHtml('https://example.com/huge', {
      dnsResolver: makeStaticDns({ 'example.com': ['93.184.216.34'] }),
      transport: { supportsIpPinning: true, fetch: fetchSpy },
    });

    expect(res.ok).toBe(false);
    expect(res.status).toBe('blocked_by_policy');
    expect(res.errorCode).toBe('RESPONSE_TOO_LARGE');
  });

  it('14. maps network/connection timeout errors cleanly without internal stack traces', async () => {
    const fetchSpy = vi.fn(async () => {
      throw new Error('CONNECTION_TIMEOUT');
    });

    const res = await safeRetrieveWebsiteHtml('https://slow.example.com/', {
      dnsResolver: makeStaticDns({ 'slow.example.com': ['93.184.216.34'] }),
      transport: { supportsIpPinning: true, fetch: fetchSpy },
    });

    expect(res.ok).toBe(false);
    expect(res.status).toBe('failed');
    expect(res.errorCode).toBe('CONNECTION_TIMEOUT');
  });

  it('15. blocks non-HTML MIME content types cleanly', async () => {
    const fetchSpy = vi.fn(async () => ({
      status: 200,
      headers: { 'content-type': 'application/pdf' },
      body: '%PDF-1.7...',
      byteLength: 50,
      remoteIp: '93.184.216.34',
      transportMode: 'ip_pinned_socket' as const,
    }));

    const res = await safeRetrieveWebsiteHtml('https://example.com/invoice.pdf', {
      dnsResolver: makeStaticDns({ 'example.com': ['93.184.216.34'] }),
      transport: { supportsIpPinning: true, fetch: fetchSpy },
    });

    expect(res.ok).toBe(false);
    expect(res.status).toBe('blocked_by_policy');
    expect(res.errorCode).toBe('UNSUPPORTED_CONTENT_TYPE');
  });

  it('16. defeats DNS rebinding via IP pinning AND aborts unpinned DNS flip scenarios', async () => {
    // 16a. Pinned socket transport: transport receives EXACT validated IP on first lookup,
    // even if attacker flips DNS immediately after to 127.0.0.1!
    let calls = 0;
    const rebindingDns: DnsResolver = {
      async resolve() {
        calls += 1;
        return { addresses: calls === 1 ? ['93.184.216.34'] : ['127.0.0.1'] };
      },
    };
    const pinnedTransportSpy = vi.fn(async (req) => ({
      status: 200,
      headers: { 'content-type': 'text/html' },
      body: '<html><body><p>Safe pinned endpoint</p></body></html>',
      byteLength: 50,
      remoteIp: req.pinnedIp,
      transportMode: 'ip_pinned_socket' as const,
    }));

    const pinnedRes = await safeRetrieveWebsiteHtml('https://rebind.example.com/', {
      dnsResolver: rebindingDns,
      transport: { supportsIpPinning: true, fetch: pinnedTransportSpy },
    });

    expect(pinnedRes.ok).toBe(true);
    expect(pinnedTransportSpy).toHaveBeenCalledWith(
      expect.objectContaining({ pinnedIp: '93.184.216.34' })
    );

    // 16b. Unpinned transport fallback: detects DNS rebinding flip prior to fetch and aborts!
    calls = 0;
    const unpinnedTransportSpy = vi.fn();
    const unpinnedRes = await safeRetrieveWebsiteHtml('https://rebind.example.com/', {
      dnsResolver: rebindingDns,
      transport: { supportsIpPinning: false, fetch: unpinnedTransportSpy },
    });

    expect(unpinnedRes.ok).toBe(false);
    expect(unpinnedRes.status).toBe('blocked_by_policy');
    expect(unpinnedRes.errorCode).toBe('DNS_REBINDING_DETECTED');
    expect(unpinnedTransportSpy).not.toHaveBeenCalled();

    // 16c. Strict requireIpPinning policy rejects non-pinning transports outright
    const policyRes = await safeRetrieveWebsiteHtml('https://example.com/', {
      dnsResolver: makeStaticDns({ 'example.com': ['93.184.216.34'] }),
      transport: { supportsIpPinning: false, fetch: unpinnedTransportSpy },
      requireIpPinning: true,
    });
    expect(policyRes.ok).toBe(false);
    expect(policyRes.status).toBe('blocked_by_policy');
  });
});
