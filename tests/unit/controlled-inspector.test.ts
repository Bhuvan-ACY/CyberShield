import http from 'node:http';
import zlib from 'node:zlib';
import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  executeControlledWebsiteInspection,
  nodePinnedHttpTransport,
} from '../../src/engine/website/controlledInspector';
import { extractWebsiteSnapshotFromHtml } from '../../src/engine/website/htmlExtractor';

describe('Controlled Website Inspector (Layer 2 Node Execution & Service Fallback)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.resetModules();
  });

  it('blocks loopback / private destinations before outbound network connection', async () => {
    const extraction = await executeControlledWebsiteInspection('http://127.0.0.1/admin');
    expect(extraction.status).toBe('blocked_by_policy');
    expect(extraction.errorCode).toBe('RESTRICTED_DESTINATION');
  });

  it('blocks embedded credentials (@ syntax) by security policy', async () => {
    const extraction = await executeControlledWebsiteInspection('https://user:pass@example.com/login');
    expect(extraction.status).toBe('failed');
    expect(extraction.errorCode).toBe('INVALID_URL');
  });

  it('retrieves gzipped HTML with IP pinning and extracts static snapshot without running scripts', async () => {
    const html = `
      <!doctype html>
      <html lang="en">
        <head>
          <title>Example Secure Notice</title>
          <meta name="description" content="Sample static snapshot description." />
        </head>
        <body>
          <h1>Account Verification</h1>
          <p>Verify your billing information immediately or access will be suspended.</p>
          <form action="/submit" method="POST">
            <label for="pw">Password</label>
            <input id="pw" type="password" name="password" />
          </form>
          <a href="https://external-check.example/verify">Verify Now</a>
          <script>window.__shouldNeverExecute = true;</script>
        </body>
      </html>
    `;
    const compressed = zlib.gzipSync(Buffer.from(html, 'utf8'));

    const server = http.createServer((req, res) => {
      expect(req.method).toBe('GET');
      expect(req.headers.cookie).toBeUndefined();
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Encoding': 'gzip',
      });
      res.end(compressed);
    });

    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
    const address = server.address();
    const port = typeof address === 'object' && address ? address.port : 0;

    try {
      expect(nodePinnedHttpTransport.supportsIpPinning).toBe(true);
      const response = await nodePinnedHttpTransport.fetch({
        url: new URL(`http://example.test:${port}/login`),
        pinnedIp: '127.0.0.1',
        ipFamily: 4,
        timeoutMs: 3000,
        maxBytes: 128 * 1024,
      });

      expect(response.status).toBe(200);
      expect(response.remoteIp).toBe('127.0.0.1');
      expect(response.transportMode).toBe('ip_pinned_socket');
      expect(response.body).toContain('Account Verification');

      const snapshot = extractWebsiteSnapshotFromHtml({
        html: response.body,
        submittedUrl: 'https://example.test/login',
        normalizedUrl: 'https://example.test/login',
        finalUrl: 'https://example.test/login',
        httpStatus: response.status,
        contentType: response.headers['content-type'],
        redirectChain: [],
        byteLength: response.byteLength,
      });

      expect(snapshot.status).toBe('completed');
      expect(snapshot.metadata?.title).toBe('Example Secure Notice');
      expect(snapshot.passwordFieldCount).toBe(1);
      expect(snapshot.externalLinkCount).toBe(1);
      expect(snapshot.content?.mainVisibleText).not.toContain('__shouldNeverExecute');
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  });

  it('falls back cleanly to /api/inspect-website-content when Supabase Edge Function returns 404', async () => {
    const fakeExtraction = {
      submittedUrl: 'https://example.com',
      normalizedUrl: 'https://example.com/',
      finalUrl: 'https://example.com/',
      domain: 'example.com',
      status: 'completed' as const,
      metadata: {
        title: 'Example Domain',
        metaDescription: 'Example domain page.',
        openGraph: {},
        httpStatus: 200,
        contentType: 'text/html',
        finalUrl: 'https://example.com/',
        redirectChain: [],
        retrievedAt: new Date().toISOString(),
      },
      forms: [],
      passwordFieldCount: 0,
      sensitiveFieldCount: 0,
      links: [],
      externalLinkCount: 0,
      brandReferences: [],
    };

    vi.doMock('../../src/lib/supabase', () => ({
      supabase: {
        functions: {
          invoke: vi.fn(async () => ({
            data: null,
            error: {
              message: 'Edge Function returned a non-2xx status code',
              context: new Response(JSON.stringify({ code: 'NOT_FOUND' }), {
                status: 404,
                headers: { 'content-type': 'application/json' },
              }),
            },
          })),
        },
      },
    }));

    const originalWindow = (globalThis as { window?: unknown }).window;
    const originalFetch = globalThis.fetch;

    (globalThis as { window?: unknown }).window = {};
    globalThis.fetch = vi.fn(async () =>
      new Response(JSON.stringify({ ok: true, extraction: fakeExtraction }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      })
    ) as unknown as typeof fetch;

    try {
      const { inspectWebsiteViaEdge } = await import(
        '../../src/features/analysis/services/websiteInspectionService'
      );
      const result = await inspectWebsiteViaEdge('https://example.com');
      expect(result.status).toBe('completed');
      expect(result.metadata?.title).toBe('Example Domain');
    } finally {
      (globalThis as { window?: unknown }).window = originalWindow;
      globalThis.fetch = originalFetch;
    }
  });

  it('maps HTTP 401 and 429 from FunctionsHttpError context accurately', async () => {
    vi.doMock('../../src/lib/supabase', () => ({
      supabase: {
        functions: {
          invoke: vi
            .fn()
            .mockResolvedValueOnce({
              data: null,
              error: {
                message: 'Edge Function returned a non-2xx status code',
                context: new Response('{}', { status: 401 }),
              },
            })
            .mockResolvedValueOnce({
              data: null,
              error: {
                message: 'Edge Function returned a non-2xx status code',
                context: new Response('{}', { status: 429 }),
              },
            }),
        },
      },
    }));

    const { inspectWebsiteViaEdge } = await import(
      '../../src/features/analysis/services/websiteInspectionService'
    );

    const authErr = await inspectWebsiteViaEdge('https://example.com');
    expect(authErr.status).toBe('failed');
    expect(authErr.errorCode).toBe('AUTH_REQUIRED');

    const rateErr = await inspectWebsiteViaEdge('https://example.com');
    expect(rateErr.status).toBe('blocked_by_policy');
    expect(rateErr.errorCode).toBe('RATE_LIMIT_EXCEEDED');
  });
});
