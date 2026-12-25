import dns from 'node:dns/promises';
import http from 'node:http';
import https from 'node:https';
import zlib from 'node:zlib';
import {
  DEFAULT_TOTAL_TIMEOUT_MS,
  DnsResolver,
  MAX_HTML_EXTRACTION_CHARS,
  MAX_REDIRECTS,
  MAX_RESPONSE_BYTES,
  safeRetrieveWebsiteHtml,
  SafeHttpTransport,
  TransportFetchRequest,
  TransportFetchResponse,
} from './security';
import { extractWebsiteSnapshotFromHtml } from './htmlExtractor';
import { WebsiteInspectionExtraction } from '../types';

/**
 * Node.js DNS resolver using authoritative A/AAAA lookups.
 */
export const nodeDnsResolver: DnsResolver = {
  async resolve(hostname: string) {
    const [v4Result, v6Result] = await Promise.allSettled([
      dns.resolve4(hostname),
      dns.resolve6(hostname),
    ]);

    const addresses: string[] = [];
    if (v4Result.status === 'fulfilled') {
      addresses.push(...v4Result.value);
    }
    if (v6Result.status === 'fulfilled') {
      addresses.push(...v6Result.value);
    }

    if (addresses.length === 0) {
      // Fallback to OS getaddrinfo when c-ares direct UDP queries fail (common on Windows)
      const lookedUp = await dns.lookup(hostname, { all: true, verbatim: true });
      for (const entry of lookedUp) {
        if (entry?.address) {
          addresses.push(entry.address);
        }
      }
    }

    if (addresses.length === 0) {
      throw new Error('DNS_RESOLUTION_FAILED');
    }

    return { addresses };
  },
};

function createDecompressor(encoding: string | undefined) {
  const norm = (encoding || '').toLowerCase().trim();
  if (norm === 'gzip' || norm === 'x-gzip') return zlib.createGunzip();
  if (norm === 'deflate') return zlib.createInflate();
  if (norm === 'br') return zlib.createBrotliDecompress();
  return null;
}

/**
 * IP-pinned Node HTTP/HTTPS transport.
 * Uses a custom `lookup` callback so the TCP socket connects strictly to the
 * pre-validated public IP address (preventing DNS rebinding attacks).
 * Never sends cookies, user authorization headers, or follows redirects automatically.
 */
export const nodePinnedHttpTransport: SafeHttpTransport = {
  supportsIpPinning: true,

  fetch(request: TransportFetchRequest): Promise<TransportFetchResponse> {
    return new Promise((resolve, reject) => {
      const { url, pinnedIp, ipFamily, timeoutMs, maxBytes } = request;
      const client = url.protocol === 'https:' ? https : http;
      const port = url.port ? Number(url.port) : url.protocol === 'https:' ? 443 : 80;

      let settled = false;
      const fail = (err: Error) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        reject(err);
      };

      const req = client.request(
        {
          protocol: url.protocol,
          hostname: url.hostname,
          port,
          path: `${url.pathname}${url.search}`,
          method: 'GET',
          servername: url.hostname,
          headers: {
            Host: url.host,
            'User-Agent': 'CyberShield-Static-Inspector/1.0 (+controlled-ssrf-safe)',
            Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.1',
            'Accept-Language': 'en-US,en;q=0.8',
            'Accept-Encoding': 'gzip, deflate, br',
            Connection: 'close',
          },
          // Pin the socket connection strictly to the validated IP
          lookup: (_hostname, options, callback) => {
            const opts = typeof options === 'object' && options !== null ? options : {};
            if (opts.all) {
              (callback as (err: NodeJS.ErrnoException | null, addresses: Array<{ address: string; family: number }>) => void)(
                null,
                [{ address: pinnedIp, family: ipFamily }]
              );
            } else {
              (callback as (err: NodeJS.ErrnoException | null, address: string, family: number) => void)(
                null,
                pinnedIp,
                ipFamily
              );
            }
          },
        },
        (res) => {
          const headers: Record<string, string> = {};
          for (const [k, v] of Object.entries(res.headers)) {
            if (typeof v === 'string') {
              headers[k.toLowerCase()] = v;
            } else if (Array.isArray(v) && v.length > 0) {
              headers[k.toLowerCase()] = v.join(', ');
            }
          }

          const remoteIp = res.socket?.remoteAddress || pinnedIp;
          const status = res.statusCode || 500;

          // Redirects do not need body buffering
          if ([301, 302, 303, 307, 308].includes(status)) {
            res.resume();
            if (!settled) {
              settled = true;
              clearTimeout(timer);
              resolve({
                status,
                headers,
                body: '',
                byteLength: 0,
                remoteIp,
                transportMode: 'ip_pinned_socket',
              });
            }
            return;
          }

          const contentLength = Number(headers['content-length'] || '0');
          if (contentLength > maxBytes) {
            req.destroy();
            fail(new Error('RESPONSE_TOO_LARGE'));
            return;
          }

          let rawBytes = 0;
          const chunks: Buffer[] = [];
          let totalDecodedBytes = 0;

          const decompressor = createDecompressor(headers['content-encoding']);
          const stream: NodeJS.ReadableStream = decompressor ? res.pipe(decompressor) : res;

          res.on('data', (rawChunk: Buffer) => {
            rawBytes += rawChunk.length;
            if (rawBytes > maxBytes) {
              req.destroy();
              fail(new Error('RESPONSE_TOO_LARGE'));
            }
          });

          stream.on('data', (chunk: Buffer) => {
            totalDecodedBytes += chunk.length;
            // Guard against compressed zip bombs as well
            if (totalDecodedBytes > maxBytes * 2) {
              req.destroy();
              fail(new Error('RESPONSE_TOO_LARGE'));
              return;
            }
            chunks.push(chunk);
          });

          stream.on('end', () => {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            const body = Buffer.concat(chunks).toString('utf8').slice(0, MAX_HTML_EXTRACTION_CHARS);
            resolve({
              status,
              headers,
              body,
              byteLength: rawBytes || totalDecodedBytes,
              remoteIp,
              transportMode: 'ip_pinned_socket',
            });
          });

          stream.on('error', (err) => {
            fail(err instanceof Error ? err : new Error('RETRIEVAL_FAILED'));
          });
        }
      );

      const timer = setTimeout(() => {
        req.destroy();
        fail(new Error('CONNECTION_TIMEOUT'));
      }, timeoutMs);

      req.on('error', (err) => {
        fail(err instanceof Error ? err : new Error('RETRIEVAL_FAILED'));
      });

      req.end();
    });
  },
};

/**
 * Executes complete Layer 2 controlled retrieval + static HTML extraction in Node.
 */
export async function executeControlledWebsiteInspection(
  rawUrl: string
): Promise<WebsiteInspectionExtraction> {
  const retrieval = await safeRetrieveWebsiteHtml(rawUrl, {
    dnsResolver: nodeDnsResolver,
    transport: nodePinnedHttpTransport,
    maxRedirects: MAX_REDIRECTS,
    timeoutMs: DEFAULT_TOTAL_TIMEOUT_MS,
    maxBytes: MAX_RESPONSE_BYTES,
    requireIpPinning: true,
  });

  if (!retrieval.ok || !retrieval.html) {
    return {
      submittedUrl: retrieval.submittedUrl,
      normalizedUrl: retrieval.normalizedUrl || retrieval.submittedUrl,
      domain: '',
      status: retrieval.status,
      forms: [],
      passwordFieldCount: 0,
      sensitiveFieldCount: 0,
      links: [],
      externalLinkCount: 0,
      brandReferences: [],
      errorCode: retrieval.errorCode || 'RETRIEVAL_FAILED',
      errorMessage: retrieval.errorMessage || 'Could not retrieve target webpage safely.',
    };
  }

  return extractWebsiteSnapshotFromHtml({
    html: retrieval.html,
    submittedUrl: retrieval.submittedUrl,
    normalizedUrl: retrieval.normalizedUrl || retrieval.submittedUrl,
    finalUrl: retrieval.finalUrl || retrieval.normalizedUrl || retrieval.submittedUrl,
    httpStatus: retrieval.httpStatus || 200,
    contentType: retrieval.contentType || 'text/html',
    redirectChain: retrieval.redirectChain,
    byteLength: retrieval.byteLength,
    transportSecurityNote: retrieval.transportSecurityNote,
  });
}
