import { WebsiteInspectionErrorCode } from './types.ts';

export const MAX_URL_LENGTH = 2048;
export const MAX_REDIRECTS = 3;
export const DEFAULT_CONNECT_TIMEOUT_MS = 4000;
export const DEFAULT_TOTAL_TIMEOUT_MS = 8000;
export const MAX_HEADER_BYTES = 16 * 1024;
export const MAX_RESPONSE_BYTES = 512 * 1024;
export const MAX_HTML_EXTRACTION_CHARS = 150_000;

export const ALLOWED_PROTOCOLS = new Set(['http:', 'https:']);
export const ALLOWED_HTML_CONTENT_TYPES = new Set(['text/html', 'application/xhtml+xml']);

const PROHIBITED_EXACT_HOSTNAMES = new Set([
  'localhost',
  'localhost.localdomain',
  'ip6-localhost',
  'ip6-loopback',
  'broadcasthost',
  'metadata',
  'metadata.google.internal',
  'metadata.goog',
  'instance-data',
]);

const PROHIBITED_HOSTNAME_SUFFIXES = [
  '.localhost',
  '.local',
  '.internal',
  '.intranet',
  '.corp',
  '.home',
  '.lan',
  '.arpa',
  '.localdomain',
  '.svc.cluster.local',
  '.cluster.local',
];

const OBFUSCATED_IP_PATTERN = /^(?:0x[0-9a-f]+|0[0-7]+|\d{7,})(?:\.(?:0x[0-9a-f]+|0[0-7]+|\d+)){0,3}$/i;
const DOTTED_IPV4_PATTERN = /^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$/;

export interface UrlValidationResult {
  valid: boolean;
  normalizedUrl?: string;
  parsed?: URL;
  hostname?: string;
  errorCode?: WebsiteInspectionErrorCode;
  errorMessage?: string;
}

export interface IpCheckResult {
  validIp: boolean;
  family?: 4 | 6;
  prohibited: boolean;
  reason?: string;
}

export interface RetrievalOutcome {
  ok: boolean;
  status: 'completed' | 'failed' | 'blocked_by_policy';
  submittedUrl: string;
  normalizedUrl?: string;
  finalUrl?: string;
  httpStatus?: number;
  contentType?: string;
  html?: string;
  byteLength?: number;
  redirectChain: string[];
  resolvedIp?: string;
  transportSecurityNote?: string;
  errorCode?: WebsiteInspectionErrorCode;
  errorMessage?: string;
}

export function parseStrictIpv4(ip: string): number | null {
  const parts = ip.split('.');
  if (parts.length !== 4) return null;

  let value = 0;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    if (part.length > 1 && part.startsWith('0')) return null;
    const octet = Number(part);
    if (!Number.isInteger(octet) || octet < 0 || octet > 255) return null;
    value = ((value << 8) | octet) >>> 0;
  }
  return value;
}

function ipv4IntToString(n: number): string {
  return [(n >>> 24) & 0xff, (n >>> 16) & 0xff, (n >>> 8) & 0xff, n & 0xff].join('.');
}

function ipv4InCidr(ipInt: number, baseIp: string, prefixLen: number): boolean {
  const baseInt = parseStrictIpv4(baseIp);
  if (baseInt === null) return false;
  if (prefixLen === 0) return true;
  const mask = (~((1 << (32 - prefixLen)) - 1)) >>> 0;
  return (ipInt & mask) === (baseInt & mask);
}

export function checkIpv4Safety(ip: string): IpCheckResult {
  const ipInt = parseStrictIpv4(ip);
  if (ipInt === null) {
    return { validIp: false, prohibited: true, reason: 'Invalid IPv4 format.' };
  }

  const blockedRanges: Array<{ cidr: [string, number]; reason: string }> = [
    { cidr: ['0.0.0.0', 8], reason: 'Unspecified network (0.0.0.0/8) is blocked.' },
    { cidr: ['10.0.0.0', 8], reason: 'Private RFC 1918 network (10.0.0.0/8) is blocked.' },
    { cidr: ['100.64.0.0', 10], reason: 'Shared CGNAT / metadata space (100.64.0.0/10) is blocked.' },
    { cidr: ['127.0.0.0', 8], reason: 'Loopback network (127.0.0.0/8) is blocked.' },
    { cidr: ['169.254.0.0', 16], reason: 'Link-local / cloud metadata range (169.254.0.0/16) is blocked.' },
    { cidr: ['172.16.0.0', 12], reason: 'Private RFC 1918 network (172.16.0.0/12) is blocked.' },
    { cidr: ['192.0.0.0', 24], reason: 'IETF protocol assignment range (192.0.0.0/24) is blocked.' },
    { cidr: ['192.0.2.0', 24], reason: 'Documentation range (192.0.2.0/24) is blocked.' },
    { cidr: ['192.88.99.0', 24], reason: 'Deprecated 6to4 relay range (192.88.99.0/24) is blocked.' },
    { cidr: ['192.168.0.0', 16], reason: 'Private RFC 1918 network (192.168.0.0/16) is blocked.' },
    { cidr: ['198.18.0.0', 15], reason: 'Benchmark network (198.18.0.0/15) is blocked.' },
    { cidr: ['198.51.100.0', 24], reason: 'Documentation range (198.51.100.0/24) is blocked.' },
    { cidr: ['203.0.113.0', 24], reason: 'Documentation range (203.0.113.0/24) is blocked.' },
    { cidr: ['224.0.0.0', 4], reason: 'Multicast address range (224.0.0.0/4) is blocked.' },
    { cidr: ['240.0.0.0', 4], reason: 'Reserved / broadcast range (240.0.0.0/4) is blocked.' },
  ];

  for (const entry of blockedRanges) {
    if (ipv4InCidr(ipInt, entry.cidr[0], entry.cidr[1])) {
      return { validIp: true, family: 4, prohibited: true, reason: entry.reason };
    }
  }

  return { validIp: true, family: 4, prohibited: false };
}

export function expandIpv6Groups(rawIp: string): number[] | null {
  let ip = rawIp.trim().toLowerCase();
  if (ip.startsWith('[') && ip.endsWith(']')) {
    ip = ip.slice(1, -1);
  }
  if (!ip || ip.includes('%')) return null;

  const lastColon = ip.lastIndexOf(':');
  if (lastColon !== -1 && ip.slice(lastColon + 1).includes('.')) {
    const ipv4Part = ip.slice(lastColon + 1);
    const ipv4Int = parseStrictIpv4(ipv4Part);
    if (ipv4Int === null) return null;
    const high = ((ipv4Int >>> 16) & 0xffff).toString(16);
    const low = (ipv4Int & 0xffff).toString(16);
    ip = `${ip.slice(0, lastColon)}:${high}:${low}`;
  }

  const doubleColonParts = ip.split('::');
  if (doubleColonParts.length > 2) return null;

  const parseSegment = (segment: string): number[] | null => {
    if (!segment) return [];
    const tokens = segment.split(':');
    const out: number[] = [];
    for (const token of tokens) {
      if (!/^[0-9a-f]{1,4}$/.test(token)) return null;
      out.push(parseInt(token, 16));
    }
    return out;
  };

  if (doubleColonParts.length === 1) {
    const groups = parseSegment(doubleColonParts[0]);
    return groups && groups.length === 8 ? groups : null;
  }

  const left = parseSegment(doubleColonParts[0]);
  const right = parseSegment(doubleColonParts[1]);
  if (!left || !right) return null;

  const missing = 8 - (left.length + right.length);
  if (missing < 1) return null;

  return [...left, ...Array(missing).fill(0), ...right];
}

export function checkIpv6Safety(rawIp: string): IpCheckResult {
  const groups = expandIpv6Groups(rawIp);
  if (!groups) {
    return { validIp: false, prohibited: true, reason: 'Invalid or zone-scoped IPv6 address.' };
  }

  const isAllZeroExceptLast = groups.slice(0, 7).every((g) => g === 0);
  if (isAllZeroExceptLast && (groups[7] === 0 || groups[7] === 1)) {
    return { validIp: true, family: 6, prohibited: true, reason: 'Unspecified or loopback IPv6 address is blocked.' };
  }

  const isIpv4Mapped = groups.slice(0, 5).every((g) => g === 0) && groups[5] === 0xffff;
  if (isIpv4Mapped) {
    const embeddedIp = ipv4IntToString(((groups[6] << 16) | groups[7]) >>> 0);
    return {
      validIp: true,
      family: 6,
      prohibited: true,
      reason: `IPv4-mapped IPv6 address (::ffff:${embeddedIp}) is blocked.`,
    };
  }

  if (groups.slice(0, 6).every((g) => g === 0)) {
    return { validIp: true, family: 6, prohibited: true, reason: 'Deprecated IPv4-compatible IPv6 range is blocked.' };
  }

  if (groups[0] === 0x0064 && groups[1] === 0xff9b && (groups[2] === 0x0001 || groups.slice(2, 6).every((g) => g === 0))) {
    return { validIp: true, family: 6, prohibited: true, reason: 'NAT64 translation prefix is blocked.' };
  }

  if (groups[0] === 0x0100 && groups.slice(1, 4).every((g) => g === 0)) {
    return { validIp: true, family: 6, prohibited: true, reason: 'Discard prefix is blocked.' };
  }

  if (groups[0] === 0x2001 && (groups[1] === 0x0000 || (groups[1] === 0x0002 && groups[2] === 0x0000) || groups[1] === 0x0db8)) {
    return { validIp: true, family: 6, prohibited: true, reason: 'Teredo/Benchmarking/Documentation IPv6 range is blocked.' };
  }

  if (groups[0] === 0x2002) {
    return { validIp: true, family: 6, prohibited: true, reason: 'Deprecated 6to4 IPv6 tunnel range is blocked.' };
  }

  if ((groups[0] & 0xfe00) === 0xfc00 || (groups[0] & 0xffc0) === 0xfe80 || (groups[0] & 0xffc0) === 0xfec0 || (groups[0] & 0xff00) === 0xff00) {
    return { validIp: true, family: 6, prohibited: true, reason: 'Private ULA, link-local, or multicast IPv6 range is blocked.' };
  }

  return { validIp: true, family: 6, prohibited: false };
}

export function classifyAndValidateIp(ip: string): IpCheckResult {
  const trimmed = ip.trim();
  return trimmed.includes(':') ? checkIpv6Safety(trimmed) : checkIpv4Safety(trimmed);
}

export function validateUrlForInspection(rawUrl: string): UrlValidationResult {
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > MAX_URL_LENGTH) {
    return {
      valid: false,
      errorCode: 'INVALID_URL',
      errorMessage: 'Please provide a valid HTTP or HTTPS web address (under 2,048 characters).',
    };
  }

  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) && !trimmed.includes('://')) {
    return {
      valid: false,
      errorCode: 'UNSUPPORTED_PROTOCOL',
      errorMessage: 'Only public HTTP and HTTPS web pages can be inspected.',
    };
  }

  const candidate = trimmed.includes('://') ? trimmed : `https://${trimmed}`;
  const schemeSepIdx = candidate.indexOf('://');
  const rawScheme = candidate.slice(0, schemeSepIdx).toLowerCase();

  if (!/^[a-z][a-z0-9+.-]*$/.test(rawScheme)) {
    return {
      valid: false,
      errorCode: 'INVALID_URL',
      errorMessage: 'The supplied web address contains a malformed protocol prefix.',
    };
  }
  if (rawScheme !== 'http' && rawScheme !== 'https') {
    return {
      valid: false,
      errorCode: 'UNSUPPORTED_PROTOCOL',
      errorMessage: `Protocol "${rawScheme}:" is not permitted. Only HTTP and HTTPS addresses can be inspected.`,
    };
  }

  const rawAuthority = (candidate.slice(schemeSepIdx + 3).split(/[/?#]/)[0]) || '';
  if (!rawAuthority || rawAuthority.includes('@')) {
    return {
      valid: false,
      errorCode: 'INVALID_URL',
      errorMessage: 'URLs with embedded credentials (@ syntax) or empty hosts are rejected by security policy.',
    };
  }

  const rawHostOnly = rawAuthority.startsWith('[') ? rawAuthority : rawAuthority.split(':')[0] || '';
  if (OBFUSCATED_IP_PATTERN.test(rawHostOnly) && !DOTTED_IPV4_PATTERN.test(rawHostOnly)) {
    return {
      valid: false,
      errorCode: 'RESTRICTED_DESTINATION',
      errorMessage: 'Obfuscated numeric, hexadecimal, or octal IP hostnames are blocked by security policy.',
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return {
      valid: false,
      errorCode: 'INVALID_URL',
      errorMessage: 'The submitted URL could not be parsed cleanly.',
    };
  }

  if (!ALLOWED_PROTOCOLS.has(parsed.protocol) || parsed.username || parsed.password) {
    return {
      valid: false,
      errorCode: 'RESTRICTED_DESTINATION',
      errorMessage: 'Unsupported protocol or embedded credentials rejected by security policy.',
    };
  }

  if (parsed.port) {
    const allowedPort =
      (parsed.protocol === 'http:' && parsed.port === '80') ||
      (parsed.protocol === 'https:' && parsed.port === '443');
    if (!allowedPort) {
      return {
        valid: false,
        errorCode: 'UNSUPPORTED_PORT',
        errorMessage: `Non-standard port :${parsed.port} is restricted. Only standard HTTP (80) and HTTPS (443) ports are permitted.`,
      };
    }
  }

  const hostname = parsed.hostname.toLowerCase().replace(/\.$/, '');
  if (!hostname || hostname.includes('%') || hostname.includes(' ') || hostname.includes('!')) {
    return {
      valid: false,
      errorCode: 'INVALID_URL',
      errorMessage: 'The URL hostname is invalid or contains ambiguous characters.',
    };
  }

  if (
    PROHIBITED_EXACT_HOSTNAMES.has(hostname) ||
    PROHIBITED_HOSTNAME_SUFFIXES.some((suffix) => hostname.endsWith(suffix))
  ) {
    return {
      valid: false,
      errorCode: 'RESTRICTED_DESTINATION',
      errorMessage: 'Localhost, internal network hostnames, and cloud metadata domains cannot be inspected.',
    };
  }

  const isIpLiteral = DOTTED_IPV4_PATTERN.test(hostname) || (hostname.startsWith('[') && hostname.endsWith(']'));
  if (isIpLiteral) {
    const ipCheck = classifyAndValidateIp(hostname);
    if (!ipCheck.validIp || ipCheck.prohibited) {
      return {
        valid: false,
        errorCode: 'RESTRICTED_DESTINATION',
        errorMessage: 'Private, loopback, link-local, multicast, or cloud metadata IP destinations are blocked.',
      };
    }
  } else if (!hostname.includes('.')) {
    return {
      valid: false,
      errorCode: 'RESTRICTED_DESTINATION',
      errorMessage: 'Single-label or unqualified internal hostnames cannot be inspected.',
    };
  }

  return {
    valid: true,
    normalizedUrl: parsed.href,
    parsed,
    hostname,
  };
}

export function isAllowedHtmlContentType(contentTypeHeader: string | undefined): boolean {
  if (!contentTypeHeader) return false;
  const mime = contentTypeHeader.split(';')[0].trim().toLowerCase();
  return ALLOWED_HTML_CONTENT_TYPES.has(mime);
}

async function resolvePublicHostIps(
  hostname: string
): Promise<
  | { ok: true; selectedIp: string; ipFamily: 4 | 6; validatedIps: string[] }
  | { ok: false; errorCode: WebsiteInspectionErrorCode; errorMessage: string }
> {
  if (DOTTED_IPV4_PATTERN.test(hostname) || (hostname.startsWith('[') && hostname.endsWith(']'))) {
    const cleanIp = hostname.startsWith('[') ? hostname.slice(1, -1) : hostname;
    const check = classifyAndValidateIp(cleanIp);
    if (!check.validIp || check.prohibited || !check.family) {
      return {
        ok: false,
        errorCode: 'RESTRICTED_DESTINATION',
        errorMessage: 'Target IP belongs to a restricted network range.',
      };
    }
    return { ok: true, selectedIp: cleanIp, ipFamily: check.family, validatedIps: [cleanIp] };
  }

  let aRecords: string[] = [];
  let aaaaRecords: string[] = [];

  try {
    const [aRes, aaaaRes] = await Promise.allSettled([
      Deno.resolveDns(hostname, 'A'),
      Deno.resolveDns(hostname, 'AAAA'),
    ]);
    if (aRes.status === 'fulfilled') aRecords = aRes.value;
    if (aaaaRes.status === 'fulfilled') aaaaRecords = aaaaRes.value;
  } catch {
    return {
      ok: false,
      errorCode: 'DNS_RESOLUTION_FAILED',
      errorMessage: 'Failed to resolve target domain name.',
    };
  }

  const allIps = [...aRecords, ...aaaaRecords].map((ip) => ip.trim()).filter(Boolean);
  if (allIps.length === 0) {
    return {
      ok: false,
      errorCode: 'DNS_RESOLUTION_FAILED',
      errorMessage: 'The domain did not resolve to any active public IP addresses.',
    };
  }

  const validatedIps: string[] = [];
  let selectedIp: string | null = null;
  let ipFamily: 4 | 6 = 4;

  for (const ip of allIps) {
    const check = classifyAndValidateIp(ip);
    if (!check.validIp || check.prohibited || !check.family) {
      return {
        ok: false,
        errorCode: 'DNS_VALIDATION_FAILED',
        errorMessage: 'Target domain resolved to a prohibited private, loopback, or internal IP address.',
      };
    }
    validatedIps.push(ip);
    if (selectedIp === null || (ipFamily === 6 && check.family === 4)) {
      selectedIp = ip;
      ipFamily = check.family;
    }
  }

  if (!selectedIp) {
    return {
      ok: false,
      errorCode: 'DNS_RESOLUTION_FAILED',
      errorMessage: 'No valid public IP destination found.',
    };
  }

  return { ok: true, selectedIp, ipFamily, validatedIps };
}

function indexOfHeaderDelimiter(buf: Uint8Array): number {
  for (let i = 0; i <= buf.length - 4; i++) {
    if (buf[i] === 13 && buf[i + 1] === 10 && buf[i + 2] === 13 && buf[i + 3] === 10) {
      return i;
    }
  }
  return -1;
}

function decodeChunkedBody(rawBytes: Uint8Array, maxBytes: number): Uint8Array {
  const decoder = new TextDecoder();
  const out = new Uint8Array(maxBytes);
  let outLen = 0;
  let pos = 0;

  while (pos < rawBytes.length) {
    // Find CRLF terminating chunk size line
    let lineEnd = -1;
    for (let i = pos; i < rawBytes.length - 1; i++) {
      if (rawBytes[i] === 13 && rawBytes[i + 1] === 10) {
        lineEnd = i;
        break;
      }
    }
    if (lineEnd === -1) break;

    const sizeToken = decoder.decode(rawBytes.slice(pos, lineEnd)).split(';')[0].trim();
    const chunkSize = parseInt(sizeToken, 16);
    if (!Number.isFinite(chunkSize) || chunkSize < 0) {
      throw new Error('RETRIEVAL_FAILED');
    }
    pos = lineEnd + 2;
    if (chunkSize === 0) break;

    if (outLen + chunkSize > maxBytes) {
      throw new Error('RESPONSE_TOO_LARGE');
    }
    if (pos + chunkSize > rawBytes.length) {
      const available = rawBytes.length - pos;
      out.set(rawBytes.slice(pos, pos + available), outLen);
      outLen += available;
      break;
    }

    out.set(rawBytes.slice(pos, pos + chunkSize), outLen);
    outLen += chunkSize;
    pos += chunkSize + 2; // Skip trailing \r\n
  }

  return out.slice(0, outLen);
}

async function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timerId: number | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timerId = setTimeout(() => reject(new Error('CONNECTION_TIMEOUT')), ms);
  });
  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    if (timerId !== undefined) clearTimeout(timerId);
  }
}

interface RawHttpResult {
  status: number;
  headers: Record<string, string>;
  body: string;
  byteLength: number;
  transportMode: 'ip_pinned_socket' | 'dns_verified_fetch';
}

/**
 * Establishes a direct TCP (+ TLS SNI if HTTPS) socket connection strictly to the
 * pre-validated IP address to eliminate DNS rebinding between DNS check and connect.
 */
async function pinnedSocketHttpGet(
  url: URL,
  pinnedIp: string,
  timeoutMs: number,
  maxBytes: number
): Promise<RawHttpResult> {
  const isHttps = url.protocol === 'https:';
  const port = url.port ? Number(url.port) : isHttps ? 443 : 80;
  let tcpConn: Deno.TcpConn | null = null;
  let activeConn: Deno.Conn | null = null;

  try {
    tcpConn = await withTimeout(
      Deno.connect({ hostname: pinnedIp, port, transport: 'tcp' }),
      Math.min(timeoutMs, DEFAULT_CONNECT_TIMEOUT_MS)
    );

    activeConn = isHttps
      ? await withTimeout(Deno.startTls(tcpConn, { hostname: url.hostname }), Math.min(timeoutMs, DEFAULT_CONNECT_TIMEOUT_MS))
      : tcpConn;

    const requestTarget = `${url.pathname || '/'}${url.search || ''}`;
    const hostHeader = url.port ? `${url.hostname}:${url.port}` : url.hostname;
    const rawReq = [
      `GET ${requestTarget} HTTP/1.1`,
      `Host: ${hostHeader}`,
      `User-Agent: CyberShield-StaticInspector/1.0`,
      `Accept: text/html,application/xhtml+xml;q=0.9`,
      `Accept-Encoding: identity`,
      `Connection: close`,
      '',
      '',
    ].join('\r\n');

    const writer = new TextEncoder().encode(rawReq);
    let written = 0;
    while (written < writer.length) {
      written += await withTimeout(activeConn.write(writer.subarray(written)), timeoutMs);
    }

    const readChunk = new Uint8Array(8192);
    let headerEndIdx = -1;
    let totalReadAfterHeader = 0;
    const bodyChunks: Uint8Array[] = [];

    // Helper buffer while locating headers
    let headAccumulator = new Uint8Array(0);

    while (headerEndIdx === -1) {
      const n = await withTimeout(activeConn.read(readChunk), timeoutMs);
      if (n === null) break;

      const slice = readChunk.slice(0, n);
      const merged = new Uint8Array(headAccumulator.length + slice.length);
      merged.set(headAccumulator, 0);
      merged.set(slice, headAccumulator.length);
      headAccumulator = merged;

      if (headAccumulator.length > MAX_HEADER_BYTES && indexOfHeaderDelimiter(headAccumulator) === -1) {
        throw new Error('RESPONSE_TOO_LARGE');
      }

      headerEndIdx = indexOfHeaderDelimiter(headAccumulator);
      if (headerEndIdx !== -1) {
        const initialBody = headAccumulator.slice(headerEndIdx + 4);
        if (initialBody.length > 0) {
          bodyChunks.push(initialBody);
          totalReadAfterHeader += initialBody.length;
        }
        headAccumulator = headAccumulator.slice(0, headerEndIdx);
        break;
      }
      if (headAccumulator.length > MAX_HEADER_BYTES) {
        throw new Error('RESPONSE_TOO_LARGE');
      }
    }

    if (headerEndIdx === -1) {
      throw new Error('RETRIEVAL_FAILED');
    }

    const headerText = new TextDecoder().decode(headAccumulator);
    const lines = headerText.split('\r\n');
    const statusLine = lines[0] || '';
    const statusMatch = statusLine.match(/^HTTP\/\d\.\d\s+(\d{3})/i);
    if (!statusMatch) {
      throw new Error('RETRIEVAL_FAILED');
    }
    const status = Number(statusMatch[1]);

    const headers: Record<string, string> = {};
    for (let i = 1; i < lines.length; i++) {
      const colonIdx = lines[i].indexOf(':');
      if (colonIdx > 0) {
        const key = lines[i].slice(0, colonIdx).trim().toLowerCase();
        if (key === 'set-cookie') continue; // Never retain cookies
        headers[key] = lines[i].slice(colonIdx + 1).trim();
      }
    }

    // Redirects return immediately without downloading body
    if ([301, 302, 303, 307, 308].includes(status)) {
      return {
        status,
        headers,
        body: '',
        byteLength: 0,
        transportMode: 'ip_pinned_socket',
      };
    }

    // Check MIME and Content-Length before streaming remaining body
    if (status >= 200 && status < 300) {
      if (!isAllowedHtmlContentType(headers['content-type'])) {
        return {
          status,
          headers,
          body: '',
          byteLength: 0,
          transportMode: 'ip_pinned_socket',
        };
      }
      const contentLen = headers['content-length'] ? Number(headers['content-length']) : null;
      if (contentLen !== null && Number.isFinite(contentLen) && contentLen > maxBytes) {
        throw new Error('RESPONSE_TOO_LARGE');
      }
    }

    // Allow tiny overhead for chunk framing when chunked
    const hardWireCap = maxBytes + 32 * 1024;
    if (totalReadAfterHeader > hardWireCap) {
      throw new Error('RESPONSE_TOO_LARGE');
    }

    while (true) {
      const n = await withTimeout(activeConn.read(readChunk), timeoutMs);
      if (n === null) break;
      totalReadAfterHeader += n;
      if (totalReadAfterHeader > hardWireCap) {
        throw new Error('RESPONSE_TOO_LARGE');
      }
      bodyChunks.push(readChunk.slice(0, n));
    }

    const rawBody = new Uint8Array(totalReadAfterHeader);
    let offset = 0;
    for (const chunk of bodyChunks) {
      rawBody.set(chunk, offset);
      offset += chunk.length;
    }

    const isChunked = (headers['transfer-encoding'] || '').toLowerCase().includes('chunked');
    const decodedBytes = isChunked ? decodeChunkedBody(rawBody, maxBytes) : rawBody;
    if (decodedBytes.length > maxBytes) {
      throw new Error('RESPONSE_TOO_LARGE');
    }

    const bodyText = new TextDecoder('utf-8', { fatal: false }).decode(decodedBytes);
    return {
      status,
      headers,
      body: bodyText,
      byteLength: decodedBytes.length,
      transportMode: 'ip_pinned_socket',
    };
  } finally {
    try {
      activeConn?.close();
    } catch {
      // Ignore close cleanup error
    }
    if (tcpConn && tcpConn !== activeConn) {
      try {
        tcpConn.close();
      } catch {
        // Ignore close cleanup error
      }
    }
  }
}

async function doubleCheckedFetchGet(
  url: URL,
  timeoutMs: number,
  maxBytes: number
): Promise<RawHttpResult> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const resp = await fetch(url.href, {
      method: 'GET',
      redirect: 'manual',
      signal: controller.signal,
      headers: {
        'User-Agent': 'CyberShield-StaticInspector/1.0',
        Accept: 'text/html,application/xhtml+xml;q=0.9',
      },
    });

    const headers: Record<string, string> = {};
    resp.headers.forEach((value, key) => {
      const lower = key.toLowerCase();
      if (lower !== 'set-cookie') {
        headers[lower] = value;
      }
    });

    if ([301, 302, 303, 307, 308].includes(resp.status)) {
      await resp.body?.cancel();
      return {
        status: resp.status,
        headers,
        body: '',
        byteLength: 0,
        transportMode: 'dns_verified_fetch',
      };
    }

    if (resp.status >= 200 && resp.status < 300 && !isAllowedHtmlContentType(headers['content-type'])) {
      await resp.body?.cancel();
      return {
        status: resp.status,
        headers,
        body: '',
        byteLength: 0,
        transportMode: 'dns_verified_fetch',
      };
    }

    const contentLen = headers['content-length'] ? Number(headers['content-length']) : null;
    if (contentLen !== null && Number.isFinite(contentLen) && contentLen > maxBytes) {
      await resp.body?.cancel();
      throw new Error('RESPONSE_TOO_LARGE');
    }

    const reader = resp.body?.getReader();
    if (!reader) {
      return {
        status: resp.status,
        headers,
        body: '',
        byteLength: 0,
        transportMode: 'dns_verified_fetch',
      };
    }

    const chunks: Uint8Array[] = [];
    let totalBytes = 0;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        totalBytes += value.length;
        if (totalBytes > maxBytes) {
          await reader.cancel();
          throw new Error('RESPONSE_TOO_LARGE');
        }
        chunks.push(value);
      }
    }

    const combined = new Uint8Array(totalBytes);
    let offset = 0;
    for (const chunk of chunks) {
      combined.set(chunk, offset);
      offset += chunk.length;
    }

    return {
      status: resp.status,
      headers,
      body: new TextDecoder('utf-8', { fatal: false }).decode(combined),
      byteLength: totalBytes,
      transportMode: 'dns_verified_fetch',
    };
  } finally {
    clearTimeout(timeout);
  }
}

function isRawSocketRestrictionError(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  const msg = err.message.toLowerCase();
  const name = err.name.toLowerCase();
  return (
    name.includes('permission') ||
    name.includes('notcapable') ||
    msg.includes('permission') ||
    msg.includes('requires net access') ||
    msg.includes('not supported') ||
    msg.includes('not implemented')
  );
}

export async function retrievePublicHtmlSafely(rawUrl: string): Promise<RetrievalOutcome> {
  const initialValidation = validateUrlForInspection(rawUrl);
  if (!initialValidation.valid || !initialValidation.parsed || !initialValidation.hostname) {
    const blocked =
      initialValidation.errorCode === 'RESTRICTED_DESTINATION' ||
      initialValidation.errorCode === 'UNSUPPORTED_PROTOCOL' ||
      initialValidation.errorCode === 'UNSUPPORTED_PORT';
    return {
      ok: false,
      status: blocked ? 'blocked_by_policy' : 'failed',
      submittedUrl: rawUrl,
      redirectChain: [],
      errorCode: initialValidation.errorCode || 'INVALID_URL',
      errorMessage: initialValidation.errorMessage || 'Invalid URL supplied.',
    };
  }

  let currentUrl = initialValidation.parsed;
  const redirectChain: string[] = [currentUrl.href];
  const deadline = Date.now() + DEFAULT_TOTAL_TIMEOUT_MS;
  const allowFallback = Deno.env.get('ALLOW_UNPINNED_FETCH_FALLBACK') !== 'false';

  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const remainingMs = deadline - Date.now();
    if (remainingMs <= 0) {
      return {
        ok: false,
        status: 'failed',
        submittedUrl: rawUrl,
        normalizedUrl: initialValidation.normalizedUrl,
        redirectChain,
        errorCode: 'CONNECTION_TIMEOUT',
        errorMessage: 'Connection timed out before completing safe retrieval.',
      };
    }

    const hostname = currentUrl.hostname.toLowerCase().replace(/\.$/, '');
    const dnsCheck = await resolvePublicHostIps(hostname);
    if (!dnsCheck.ok) {
      const blocked = dnsCheck.errorCode === 'DNS_VALIDATION_FAILED' || dnsCheck.errorCode === 'RESTRICTED_DESTINATION';
      return {
        ok: false,
        status: blocked ? 'blocked_by_policy' : 'failed',
        submittedUrl: rawUrl,
        normalizedUrl: initialValidation.normalizedUrl,
        redirectChain,
        errorCode: dnsCheck.errorCode,
        errorMessage: dnsCheck.errorMessage,
      };
    }

    let httpRes: RawHttpResult;
    try {
      httpRes = await pinnedSocketHttpGet(currentUrl, dnsCheck.selectedIp, remainingMs, MAX_RESPONSE_BYTES);
    } catch (err: unknown) {
      if (isRawSocketRestrictionError(err) && allowFallback) {
        // Re-verify DNS consistency before fallback fetch when raw TCP sockets are restricted by managed host
        const recheck = await resolvePublicHostIps(hostname);
        if (!recheck.ok || !recheck.validatedIps.some((ip) => dnsCheck.validatedIps.includes(ip))) {
          return {
            ok: false,
            status: 'blocked_by_policy',
            submittedUrl: rawUrl,
            normalizedUrl: initialValidation.normalizedUrl,
            redirectChain,
            errorCode: 'DNS_REBINDING_DETECTED',
            errorMessage: 'Inconsistent DNS answers detected prior to retrieval; aborted.',
          };
        }
        try {
          httpRes = await doubleCheckedFetchGet(currentUrl, remainingMs, MAX_RESPONSE_BYTES);
        } catch (fallbackErr: unknown) {
          const msg = fallbackErr instanceof Error ? fallbackErr.message : '';
          return {
            ok: false,
            status: msg === 'RESPONSE_TOO_LARGE' ? 'blocked_by_policy' : 'failed',
            submittedUrl: rawUrl,
            normalizedUrl: initialValidation.normalizedUrl,
            redirectChain,
            errorCode:
              msg === 'RESPONSE_TOO_LARGE'
                ? 'RESPONSE_TOO_LARGE'
                : msg === 'CONNECTION_TIMEOUT' || msg.includes('abort')
                ? 'CONNECTION_TIMEOUT'
                : 'RETRIEVAL_FAILED',
            errorMessage:
              msg === 'RESPONSE_TOO_LARGE'
                ? 'Target webpage exceeded the 512 KB inspection limit.'
                : 'Could not retrieve the target webpage safely.',
          };
        }
      } else {
        const msg = err instanceof Error ? err.message : '';
        return {
          ok: false,
          status: msg === 'RESPONSE_TOO_LARGE' ? 'blocked_by_policy' : 'failed',
          submittedUrl: rawUrl,
          normalizedUrl: initialValidation.normalizedUrl,
          redirectChain,
          errorCode:
            msg === 'RESPONSE_TOO_LARGE'
              ? 'RESPONSE_TOO_LARGE'
              : msg === 'CONNECTION_TIMEOUT'
              ? 'CONNECTION_TIMEOUT'
              : 'RETRIEVAL_FAILED',
          errorMessage:
            msg === 'RESPONSE_TOO_LARGE'
              ? 'Target webpage exceeded the 512 KB inspection limit.'
              : msg === 'CONNECTION_TIMEOUT'
              ? 'Connection timed out while contacting the target website.'
              : 'Unable to retrieve the webpage safely.',
        };
      }
    }

    if ([301, 302, 303, 307, 308].includes(httpRes.status)) {
      if (hop >= MAX_REDIRECTS) {
        return {
          ok: false,
          status: 'blocked_by_policy',
          submittedUrl: rawUrl,
          normalizedUrl: initialValidation.normalizedUrl,
          redirectChain,
          errorCode: 'REDIRECT_LIMIT_EXCEEDED',
          errorMessage: `Exceeded maximum allowed redirect limit (${MAX_REDIRECTS} hops).`,
        };
      }

      const location = httpRes.headers['location'];
      if (!location) {
        return {
          ok: false,
          status: 'failed',
          submittedUrl: rawUrl,
          normalizedUrl: initialValidation.normalizedUrl,
          redirectChain,
          errorCode: 'RETRIEVAL_FAILED',
          errorMessage: 'Server returned redirect without destination header.',
        };
      }

      let nextHref: string;
      try {
        nextHref = new URL(location, currentUrl.href).href;
      } catch {
        return {
          ok: false,
          status: 'blocked_by_policy',
          submittedUrl: rawUrl,
          normalizedUrl: initialValidation.normalizedUrl,
          redirectChain,
          errorCode: 'REDIRECT_BLOCKED',
          errorMessage: 'Malformed redirect target blocked.',
        };
      }

      const nextCheck = validateUrlForInspection(nextHref);
      if (!nextCheck.valid || !nextCheck.parsed) {
        return {
          ok: false,
          status: 'blocked_by_policy',
          submittedUrl: rawUrl,
          normalizedUrl: initialValidation.normalizedUrl,
          redirectChain,
          errorCode: 'REDIRECT_BLOCKED',
          errorMessage: `Redirect blocked by security policy: ${nextCheck.errorMessage || 'Restricted target'}`,
        };
      }

      currentUrl = nextCheck.parsed;
      redirectChain.push(currentUrl.href);
      continue;
    }

    if (httpRes.status < 200 || httpRes.status >= 300) {
      return {
        ok: false,
        status: 'failed',
        submittedUrl: rawUrl,
        normalizedUrl: initialValidation.normalizedUrl,
        finalUrl: currentUrl.href,
        httpStatus: httpRes.status,
        redirectChain,
        errorCode: 'UPSTREAM_HTTP_ERROR',
        errorMessage: `Target website returned HTTP ${httpRes.status}.`,
      };
    }

    const contentType = httpRes.headers['content-type']?.split(';')[0]?.trim() || 'unknown';
    if (!isAllowedHtmlContentType(httpRes.headers['content-type'])) {
      return {
        ok: false,
        status: 'blocked_by_policy',
        submittedUrl: rawUrl,
        normalizedUrl: initialValidation.normalizedUrl,
        finalUrl: currentUrl.href,
        httpStatus: httpRes.status,
        contentType,
        redirectChain,
        errorCode: 'UNSUPPORTED_CONTENT_TYPE',
        errorMessage: `Unsupported response content type ("${contentType}"). Only public HTML pages are inspected.`,
      };
    }

    if (!httpRes.body.trim()) {
      return {
        ok: false,
        status: 'failed',
        submittedUrl: rawUrl,
        normalizedUrl: initialValidation.normalizedUrl,
        finalUrl: currentUrl.href,
        httpStatus: httpRes.status,
        contentType,
        redirectChain,
        errorCode: 'EMPTY_HTML',
        errorMessage: 'Target webpage returned an empty HTML response.',
      };
    }

    return {
      ok: true,
      status: 'completed',
      submittedUrl: rawUrl,
      normalizedUrl: initialValidation.normalizedUrl,
      finalUrl: currentUrl.href,
      httpStatus: httpRes.status,
      contentType,
      html: httpRes.body.slice(0, MAX_HTML_EXTRACTION_CHARS),
      byteLength: httpRes.byteLength,
      redirectChain,
      resolvedIp: dnsCheck.selectedIp,
      transportSecurityNote:
        httpRes.transportMode === 'ip_pinned_socket'
          ? 'Retrieved via IP-pinned direct socket connection after DNS validation (zero DNS rebinding exposure, zero cookies/scripts).'
          : 'Retrieved via restricted runtime fetch after dual-pass public DNS validation and manual redirect checks (zero cookies/scripts).',
    };
  }

  return {
    ok: false,
    status: 'blocked_by_policy',
    submittedUrl: rawUrl,
    normalizedUrl: initialValidation.normalizedUrl,
    redirectChain,
    errorCode: 'REDIRECT_LIMIT_EXCEEDED',
    errorMessage: `Exceeded maximum allowed redirect limit (${MAX_REDIRECTS} hops).`,
  };
}
