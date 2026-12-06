import { WebsiteInspectionErrorCode } from '../types';

export const MAX_URL_LENGTH = 2048;
export const MAX_REDIRECTS = 3;
export const DEFAULT_CONNECT_TIMEOUT_MS = 4000;
export const DEFAULT_TOTAL_TIMEOUT_MS = 8000;
export const MAX_RESPONSE_BYTES = 512 * 1024; // 512 KB hard cap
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
  isIpLiteral?: boolean;
  errorCode?: WebsiteInspectionErrorCode;
  errorMessage?: string;
}

export interface IpCheckResult {
  validIp: boolean;
  family?: 4 | 6;
  prohibited: boolean;
  reason?: string;
}

export interface DnsResolutionResult {
  addresses: string[];
}

export interface DnsResolver {
  resolve(hostname: string): Promise<DnsResolutionResult>;
}

export interface TransportFetchRequest {
  url: URL;
  pinnedIp: string;
  ipFamily: 4 | 6;
  timeoutMs: number;
  maxBytes: number;
}

export interface TransportFetchResponse {
  status: number;
  headers: Record<string, string>;
  body: string;
  byteLength: number;
  remoteIp?: string;
  transportMode: 'ip_pinned_socket' | 'dns_verified_fetch';
}

export interface SafeHttpTransport {
  readonly supportsIpPinning: boolean;
  fetch(request: TransportFetchRequest): Promise<TransportFetchResponse>;
}

export interface RetrievalOptions {
  dnsResolver: DnsResolver;
  transport: SafeHttpTransport;
  maxRedirects?: number;
  timeoutMs?: number;
  maxBytes?: number;
  requireIpPinning?: boolean;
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

/**
 * Parses a strict dotted-decimal IPv4 address into a 32-bit unsigned integer.
 * Rejects leading zeros (octal ambiguity) and out-of-range octets.
 */
export function parseStrictIpv4(ip: string): number | null {
  const parts = ip.split('.');
  if (parts.length !== 4) return null;

  let value = 0;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    if (part.length > 1 && part.startsWith('0')) return null; // Reject octal-like leading zero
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

/**
 * Checks whether an IPv4 address belongs to any prohibited internal, loopback,
 * link-local, CGNAT, cloud metadata, multicast, benchmarking, or reserved range.
 */
export function checkIpv4Safety(ip: string): IpCheckResult {
  const ipInt = parseStrictIpv4(ip);
  if (ipInt === null) {
    return { validIp: false, prohibited: true, reason: 'Invalid IPv4 format.' };
  }

  const blockedRanges: Array<{ cidr: [string, number]; reason: string }> = [
    { cidr: ['0.0.0.0', 8], reason: 'Unspecified / "this host" network (0.0.0.0/8) is blocked.' },
    { cidr: ['10.0.0.0', 8], reason: 'Private RFC 1918 network (10.0.0.0/8) is blocked.' },
    { cidr: ['100.64.0.0', 10], reason: 'Shared CGNAT / internal cloud space (100.64.0.0/10) is blocked.' },
    { cidr: ['127.0.0.0', 8], reason: 'Loopback network (127.0.0.0/8) is blocked.' },
    { cidr: ['169.254.0.0', 16], reason: 'Link-local / cloud metadata range (169.254.0.0/16) is blocked.' },
    { cidr: ['172.16.0.0', 12], reason: 'Private RFC 1918 network (172.16.0.0/12) is blocked.' },
    { cidr: ['192.0.0.0', 24], reason: 'IETF protocol assignment range (192.0.0.0/24) is blocked.' },
    { cidr: ['192.0.2.0', 24], reason: 'Documentation TEST-NET-1 range (192.0.2.0/24) is blocked.' },
    { cidr: ['192.88.99.0', 24], reason: 'Deprecated 6to4 relay range (192.88.99.0/24) is blocked.' },
    { cidr: ['192.168.0.0', 16], reason: 'Private RFC 1918 network (192.168.0.0/16) is blocked.' },
    { cidr: ['198.18.0.0', 15], reason: 'Benchmark testing network (198.18.0.0/15) is blocked.' },
    { cidr: ['198.51.100.0', 24], reason: 'Documentation TEST-NET-2 range (198.51.100.0/24) is blocked.' },
    { cidr: ['203.0.113.0', 24], reason: 'Documentation TEST-NET-3 range (203.0.113.0/24) is blocked.' },
    { cidr: ['224.0.0.0', 4], reason: 'Multicast address range (224.0.0.0/4) is blocked.' },
    { cidr: ['240.0.0.0', 4], reason: 'Reserved / broadcast address range (240.0.0.0/4) is blocked.' },
  ];

  for (const entry of blockedRanges) {
    if (ipv4InCidr(ipInt, entry.cidr[0], entry.cidr[1])) {
      return { validIp: true, family: 4, prohibited: true, reason: entry.reason };
    }
  }

  return { validIp: true, family: 4, prohibited: false };
}

/**
 * Expands an IPv6 string (including :: compression and embedded IPv4 suffix) into 8 16-bit groups.
 */
export function expandIpv6Groups(rawIp: string): number[] | null {
  let ip = rawIp.trim().toLowerCase();
  if (ip.startsWith('[') && ip.endsWith(']')) {
    ip = ip.slice(1, -1);
  }
  if (!ip || ip.includes('%')) {
    // Zone identifiers like fe80::1%eth0 are strictly rejected
    return null;
  }

  // Handle embedded IPv4 suffix (e.g. ::ffff:127.0.0.1 or 64:ff9b::10.0.0.1)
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

/**
 * Checks whether an IPv6 address belongs to loopback, ULA, link-local,
 * IPv4-mapped internal space, NAT64, Teredo, 6to4, multicast, or reserved blocks.
 */
export function checkIpv6Safety(rawIp: string): IpCheckResult {
  const groups = expandIpv6Groups(rawIp);
  if (!groups) {
    return { validIp: false, prohibited: true, reason: 'Invalid or zone-scoped IPv6 address.' };
  }

  const isAllZeroExceptLast = groups.slice(0, 7).every((g) => g === 0);

  // ::/128 Unspecified
  if (isAllZeroExceptLast && groups[7] === 0) {
    return { validIp: true, family: 6, prohibited: true, reason: 'Unspecified IPv6 address (::) is blocked.' };
  }
  // ::1/128 Loopback
  if (isAllZeroExceptLast && groups[7] === 1) {
    return { validIp: true, family: 6, prohibited: true, reason: 'IPv6 loopback address (::1) is blocked.' };
  }

  // ::ffff:0:0/96 (IPv4-mapped IPv6)
  const isIpv4Mapped =
    groups.slice(0, 5).every((g) => g === 0) && groups[5] === 0xffff;
  if (isIpv4Mapped) {
    const embeddedInt = ((groups[6] << 16) | groups[7]) >>> 0;
    const embeddedIp = ipv4IntToString(embeddedInt);
    const v4Check = checkIpv4Safety(embeddedIp);
    return {
      validIp: true,
      family: 6,
      prohibited: true,
      reason: v4Check.prohibited
        ? `IPv4-mapped IPv6 targeting blocked address (${embeddedIp}): ${v4Check.reason}`
        : `IPv4-mapped IPv6 addresses (::ffff:${embeddedIp}) are blocked by SSRF policy.`,
    };
  }

  // ::/96 Deprecated IPv4-compatible IPv6
  if (groups.slice(0, 6).every((g) => g === 0)) {
    return { validIp: true, family: 6, prohibited: true, reason: 'Deprecated IPv4-compatible IPv6 range (::/96) is blocked.' };
  }

  // 64:ff9b::/96 or 64:ff9b:1::/48 NAT64 prefixes
  if (groups[0] === 0x0064 && groups[1] === 0xff9b && (groups[2] === 0x0001 || groups.slice(2, 6).every((g) => g === 0))) {
    return { validIp: true, family: 6, prohibited: true, reason: 'NAT64 translation prefix (64:ff9b::) is blocked.' };
  }

  // 100::/64 Discard-Only
  if (groups[0] === 0x0100 && groups.slice(1, 4).every((g) => g === 0)) {
    return { validIp: true, family: 6, prohibited: true, reason: 'IPv6 discard prefix (100::/64) is blocked.' };
  }

  // 2001::/32 Teredo, 2001:2::/48 Benchmarking, 2001:db8::/32 Documentation
  if (groups[0] === 0x2001) {
    if (groups[1] === 0x0000) {
      return { validIp: true, family: 6, prohibited: true, reason: 'Teredo IPv6 tunnel prefix (2001::/32) is blocked.' };
    }
    if (groups[1] === 0x0002 && groups[2] === 0x0000) {
      return { validIp: true, family: 6, prohibited: true, reason: 'IPv6 benchmarking prefix (2001:2::/48) is blocked.' };
    }
    if (groups[1] === 0x0db8) {
      return { validIp: true, family: 6, prohibited: true, reason: 'IPv6 documentation prefix (2001:db8::/32) is blocked.' };
    }
  }

  // 2002::/16 6to4 prefix (carries embedded IPv4 in groups[1] and groups[2])
  if (groups[0] === 0x2002) {
    const embeddedInt = ((groups[1] << 16) | groups[2]) >>> 0;
    const embeddedIp = ipv4IntToString(embeddedInt);
    const v4Check = checkIpv4Safety(embeddedIp);
    return {
      validIp: true,
      family: 6,
      prohibited: true,
      reason: v4Check.prohibited
        ? `6to4 address wrapping prohibited IPv4 (${embeddedIp})`
        : 'Deprecated 6to4 tunnel range (2002::/16) is blocked.',
    };
  }

  // fc00::/7 Unique Local Addresses (includes AWS IPv6 metadata fd00:ec2::254)
  if ((groups[0] & 0xfe00) === 0xfc00) {
    return { validIp: true, family: 6, prohibited: true, reason: 'Unique Local IPv6 address range (fc00::/7) is blocked.' };
  }

  // fe80::/10 Link-local
  if ((groups[0] & 0xffc0) === 0xfe80) {
    return { validIp: true, family: 6, prohibited: true, reason: 'Link-local IPv6 range (fe80::/10) is blocked.' };
  }

  // fec0::/10 Deprecated site-local
  if ((groups[0] & 0xffc0) === 0xfec0) {
    return { validIp: true, family: 6, prohibited: true, reason: 'Deprecated site-local IPv6 range (fec0::/10) is blocked.' };
  }

  // ff00::/8 Multicast
  if ((groups[0] & 0xff00) === 0xff00) {
    return { validIp: true, family: 6, prohibited: true, reason: 'Multicast IPv6 range (ff00::/8) is blocked.' };
  }

  return { validIp: true, family: 6, prohibited: false };
}

/**
 * Validates any resolved IP address (IPv4 or IPv6).
 */
export function classifyAndValidateIp(ip: string): IpCheckResult {
  const trimmed = ip.trim();
  if (trimmed.includes(':')) {
    return checkIpv6Safety(trimmed);
  }
  return checkIpv4Safety(trimmed);
}

/**
 * Validates a URL string before any network resolution is permitted.
 */
export function validateUrlForInspection(rawUrl: string): UrlValidationResult {
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > MAX_URL_LENGTH) {
    return {
      valid: false,
      errorCode: 'INVALID_URL',
      errorMessage: 'Please provide a valid HTTP or HTTPS web address (under 2,048 characters).',
    };
  }

  // Reject bare dangerous schemes before assuming https://
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) && !trimmed.includes('://')) {
    return {
      valid: false,
      errorCode: 'UNSUPPORTED_PROTOCOL',
      errorMessage: 'Only public HTTP and HTTPS web pages can be inspected.',
    };
  }

  const candidate = trimmed.includes('://') ? trimmed : `https://${trimmed}`;

  // Inspect raw authority before WHATWG parser canonicalizes integer/hex/octal IPs or credentials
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

  const rawAfterScheme = candidate.slice(schemeSepIdx + 3);
  const rawAuthority = rawAfterScheme.split(/[/?#]/)[0] || '';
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

  if (!ALLOWED_PROTOCOLS.has(parsed.protocol)) {
    return {
      valid: false,
      errorCode: 'UNSUPPORTED_PROTOCOL',
      errorMessage: `Protocol "${parsed.protocol}" is prohibited. Only HTTP and HTTPS are allowed.`,
    };
  }

  if (parsed.username || parsed.password) {
    return {
      valid: false,
      errorCode: 'INVALID_URL',
      errorMessage: 'Embedded credentials inside URLs are blocked by security policy.',
    };
  }

  // Only allow explicit standard web ports or omitted default port
  if (parsed.port) {
    const isPermittedPort =
      (parsed.protocol === 'http:' && parsed.port === '80') ||
      (parsed.protocol === 'https:' && parsed.port === '443');
    if (!isPermittedPort) {
      return {
        valid: false,
        errorCode: 'UNSUPPORTED_PORT',
        errorMessage: `Non-standard port :${parsed.port} is restricted. Website inspection permits only standard HTTP (80) and HTTPS (443) ports.`,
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

  // Block internal/localhost hostnames and suffixes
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

  const isIpv4Literal = DOTTED_IPV4_PATTERN.test(hostname);
  const isIpv6Literal = hostname.startsWith('[') && hostname.endsWith(']');
  const isIpLiteral = isIpv4Literal || isIpv6Literal;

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
    // Reject single-label hostnames (e.g. http://redis/ or http://internal-api/)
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
    isIpLiteral,
  };
}

/**
 * Resolves a hostname and validates EVERY returned IPv4/IPv6 record.
 * Rejects if DNS lookup fails, yields no usable records, or includes any private/reserved address.
 */
export async function resolveAndValidateHostname(
  hostname: string,
  dnsResolver: DnsResolver
): Promise<
  | { ok: true; selectedIp: string; ipFamily: 4 | 6; validatedIps: string[] }
  | { ok: false; errorCode: WebsiteInspectionErrorCode; errorMessage: string }
> {
  // IP literal already passed check in validateUrlForInspection
  if (DOTTED_IPV4_PATTERN.test(hostname) || (hostname.startsWith('[') && hostname.endsWith(']'))) {
    const cleanIp = hostname.startsWith('[') ? hostname.slice(1, -1) : hostname;
    const check = classifyAndValidateIp(cleanIp);
    if (!check.validIp || check.prohibited || !check.family) {
      return {
        ok: false,
        errorCode: 'RESTRICTED_DESTINATION',
        errorMessage: 'Target IP address belongs to a restricted or non-public network range.',
      };
    }
    return { ok: true, selectedIp: cleanIp, ipFamily: check.family, validatedIps: [cleanIp] };
  }

  let dnsResult: DnsResolutionResult;
  try {
    dnsResult = await dnsResolver.resolve(hostname);
  } catch {
    return {
      ok: false,
      errorCode: 'DNS_RESOLUTION_FAILED',
      errorMessage: 'Unable to resolve the website domain name cleanly.',
    };
  }

  const addresses = (dnsResult.addresses || []).map((a) => a.trim()).filter(Boolean);
  if (addresses.length === 0) {
    return {
      ok: false,
      errorCode: 'DNS_RESOLUTION_FAILED',
      errorMessage: 'The domain did not return any public IP addresses.',
    };
  }

  const validatedIps: string[] = [];
  let preferredIp: string | null = null;
  let preferredFamily: 4 | 6 = 4;

  for (const addr of addresses) {
    const check = classifyAndValidateIp(addr);
    if (!check.validIp || check.prohibited || !check.family) {
      return {
        ok: false,
        errorCode: 'DNS_VALIDATION_FAILED',
        errorMessage: 'Domain resolved to a restricted internal, loopback, or non-public network address.',
      };
    }
    validatedIps.push(addr);
    // Prefer IPv4 first for broad TCP reachability when dual-stack
    if (preferredIp === null || (preferredFamily === 6 && check.family === 4)) {
      preferredIp = addr;
      preferredFamily = check.family;
    }
  }

  if (!preferredIp) {
    return {
      ok: false,
      errorCode: 'DNS_RESOLUTION_FAILED',
      errorMessage: 'No valid public IP destination was found for this domain.',
    };
  }

  return {
    ok: true,
    selectedIp: preferredIp,
    ipFamily: preferredFamily,
    validatedIps,
  };
}

/**
 * Strips parameters from Content-Type header and enforces strict HTML MIME allowlist.
 */
export function isAllowedHtmlContentType(contentTypeHeader: string | undefined): boolean {
  if (!contentTypeHeader) return false;
  const mimeType = contentTypeHeader.split(';')[0].trim().toLowerCase();
  return ALLOWED_HTML_CONTENT_TYPES.has(mimeType);
}

/**
 * Controlled website retrieval coordinator:
 * - Pre-validates initial URL
 * - Resolves and validates DNS before every hop
 * - Uses IP-pinned transport (when supported) to prevent DNS rebinding TOCTOU
 * - Disables automatic redirects and manually re-validates every hop up to MAX_REDIRECTS
 * - Enforces Content-Type, byte size limit, and total timeout
 */
export async function safeRetrieveWebsiteHtml(
  rawUrl: string,
  options: RetrievalOptions
): Promise<RetrievalOutcome> {
  const maxRedirects = options.maxRedirects ?? MAX_REDIRECTS;
  const totalTimeoutMs = options.timeoutMs ?? DEFAULT_TOTAL_TIMEOUT_MS;
  const maxBytes = options.maxBytes ?? MAX_RESPONSE_BYTES;
  const deadline = Date.now() + totalTimeoutMs;

  if (options.requireIpPinning && !options.transport.supportsIpPinning) {
    return {
      ok: false,
      status: 'blocked_by_policy',
      submittedUrl: rawUrl,
      redirectChain: [],
      errorCode: 'DNS_VALIDATION_FAILED',
      errorMessage:
        'Website retrieval is disabled because the current runtime cannot enforce IP-pinned anti-DNS-rebinding connections.',
    };
  }

  const initialValidation = validateUrlForInspection(rawUrl);
  if (!initialValidation.valid || !initialValidation.parsed || !initialValidation.hostname) {
    const isPolicyBlock =
      initialValidation.errorCode === 'RESTRICTED_DESTINATION' ||
      initialValidation.errorCode === 'UNSUPPORTED_PROTOCOL' ||
      initialValidation.errorCode === 'UNSUPPORTED_PORT';
    return {
      ok: false,
      status: isPolicyBlock ? 'blocked_by_policy' : 'failed',
      submittedUrl: rawUrl,
      redirectChain: [],
      errorCode: initialValidation.errorCode || 'INVALID_URL',
      errorMessage: initialValidation.errorMessage || 'Invalid URL submitted for inspection.',
    };
  }

  let currentUrl = initialValidation.parsed;
  const redirectChain: string[] = [currentUrl.href];

  for (let hop = 0; hop <= maxRedirects; hop++) {
    const remainingMs = deadline - Date.now();
    if (remainingMs <= 0) {
      return {
        ok: false,
        status: 'failed',
        submittedUrl: rawUrl,
        normalizedUrl: initialValidation.normalizedUrl,
        redirectChain,
        errorCode: 'CONNECTION_TIMEOUT',
        errorMessage: 'The target website took too long to respond within the safety timeout window.',
      };
    }

    const hostname = currentUrl.hostname.toLowerCase().replace(/\.$/, '');
    const dnsCheck = await resolveAndValidateHostname(hostname, options.dnsResolver);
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

    // If transport lacks true socket IP pinning, double-check DNS consistency immediately before fetch
    if (!options.transport.supportsIpPinning) {
      const recheck = await resolveAndValidateHostname(hostname, options.dnsResolver);
      if (!recheck.ok) {
        return {
          ok: false,
          status: 'blocked_by_policy',
          submittedUrl: rawUrl,
          normalizedUrl: initialValidation.normalizedUrl,
          redirectChain,
          errorCode: 'DNS_REBINDING_DETECTED',
          errorMessage: 'DNS resolution became unsafe between validation and retrieval; connection aborted.',
        };
      }
      const hasOverlap = recheck.validatedIps.some((ip) => dnsCheck.validatedIps.includes(ip));
      if (!hasOverlap) {
        return {
          ok: false,
          status: 'blocked_by_policy',
          submittedUrl: rawUrl,
          normalizedUrl: initialValidation.normalizedUrl,
          redirectChain,
          errorCode: 'DNS_REBINDING_DETECTED',
          errorMessage: 'Inconsistent DNS answers detected (potential DNS rebinding); request aborted.',
        };
      }
    }

    let response: TransportFetchResponse;
    try {
      response = await options.transport.fetch({
        url: currentUrl,
        pinnedIp: dnsCheck.selectedIp,
        ipFamily: dnsCheck.ipFamily,
        timeoutMs: remainingMs,
        maxBytes,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : '';
      if (message === 'CONNECTION_TIMEOUT' || message.includes('AbortError') || message.includes('timed out')) {
        return {
          ok: false,
          status: 'failed',
          submittedUrl: rawUrl,
          normalizedUrl: initialValidation.normalizedUrl,
          redirectChain,
          errorCode: 'CONNECTION_TIMEOUT',
          errorMessage: 'Connection timed out while attempting to retrieve the webpage safely.',
        };
      }
      if (message === 'RESPONSE_TOO_LARGE') {
        return {
          ok: false,
          status: 'blocked_by_policy',
          submittedUrl: rawUrl,
          normalizedUrl: initialValidation.normalizedUrl,
          redirectChain,
          errorCode: 'RESPONSE_TOO_LARGE',
          errorMessage: `The webpage exceeded the maximum permitted static inspection size limit (${Math.round(maxBytes / 1024)} KB).`,
        };
      }
      return {
        ok: false,
        status: 'failed',
        submittedUrl: rawUrl,
        normalizedUrl: initialValidation.normalizedUrl,
        redirectChain,
        errorCode: 'RETRIEVAL_FAILED',
        errorMessage: 'Could not retrieve the target webpage safely.',
      };
    }

    // Verify connected remote IP (if surfaced by transport) is safe and matches pinned address
    if (response.remoteIp) {
      const remoteCheck = classifyAndValidateIp(response.remoteIp);
      if (!remoteCheck.validIp || remoteCheck.prohibited) {
        return {
          ok: false,
          status: 'blocked_by_policy',
          submittedUrl: rawUrl,
          normalizedUrl: initialValidation.normalizedUrl,
          redirectChain,
          errorCode: 'DNS_REBINDING_DETECTED',
          errorMessage: 'Connection resolved to an unauthorized non-public endpoint.',
        };
      }
      if (options.transport.supportsIpPinning && response.remoteIp !== dnsCheck.selectedIp) {
        return {
          ok: false,
          status: 'blocked_by_policy',
          submittedUrl: rawUrl,
          normalizedUrl: initialValidation.normalizedUrl,
          redirectChain,
          errorCode: 'DNS_REBINDING_DETECTED',
          errorMessage: 'Observed connection endpoint mismatched validated public IP (possible DNS rebinding).',
        };
      }
    }

    // Check redirect codes manually
    if (response.status >= 300 && response.status < 400 && [301, 302, 303, 307, 308].includes(response.status)) {
      if (hop >= maxRedirects) {
        return {
          ok: false,
          status: 'blocked_by_policy',
          submittedUrl: rawUrl,
          normalizedUrl: initialValidation.normalizedUrl,
          redirectChain,
          errorCode: 'REDIRECT_LIMIT_EXCEEDED',
          errorMessage: `Exceeded maximum allowed redirect limit (${maxRedirects} hops).`,
        };
      }

      const location = response.headers['location'] || response.headers['Location'];
      if (!location) {
        return {
          ok: false,
          status: 'failed',
          submittedUrl: rawUrl,
          normalizedUrl: initialValidation.normalizedUrl,
          redirectChain,
          errorCode: 'RETRIEVAL_FAILED',
          errorMessage: 'Target server returned a redirect status without a destination URL.',
        };
      }

      let resolvedNextUrl: string;
      try {
        resolvedNextUrl = new URL(location, currentUrl.href).href;
      } catch {
        return {
          ok: false,
          status: 'blocked_by_policy',
          submittedUrl: rawUrl,
          normalizedUrl: initialValidation.normalizedUrl,
          redirectChain,
          errorCode: 'REDIRECT_BLOCKED',
          errorMessage: 'Redirect target was malformed and blocked.',
        };
      }

      const redirectValidation = validateUrlForInspection(resolvedNextUrl);
      if (!redirectValidation.valid || !redirectValidation.parsed) {
        return {
          ok: false,
          status: 'blocked_by_policy',
          submittedUrl: rawUrl,
          normalizedUrl: initialValidation.normalizedUrl,
          redirectChain,
          errorCode: 'REDIRECT_BLOCKED',
          errorMessage: `Redirect destination was blocked by SSRF security policy: ${redirectValidation.errorMessage || 'Restricted target'}`,
        };
      }

      currentUrl = redirectValidation.parsed;
      redirectChain.push(currentUrl.href);
      continue;
    }

    // Non-2xx status check
    if (response.status < 200 || response.status >= 300) {
      return {
        ok: false,
        status: 'failed',
        submittedUrl: rawUrl,
        normalizedUrl: initialValidation.normalizedUrl,
        finalUrl: currentUrl.href,
        httpStatus: response.status,
        redirectChain,
        errorCode: 'UPSTREAM_HTTP_ERROR',
        errorMessage: `Target webpage returned HTTP status ${response.status}. Public HTML content was not retrieved.`,
      };
    }

    // Enforce byte cap even if transport didn't throw early
    if (response.byteLength > maxBytes) {
      return {
        ok: false,
        status: 'blocked_by_policy',
        submittedUrl: rawUrl,
        normalizedUrl: initialValidation.normalizedUrl,
        finalUrl: currentUrl.href,
        httpStatus: response.status,
        redirectChain,
        errorCode: 'RESPONSE_TOO_LARGE',
        errorMessage: `The webpage exceeded the maximum permitted static inspection size limit (${Math.round(maxBytes / 1024)} KB).`,
      };
    }

    const contentTypeHeader = response.headers['content-type'] || response.headers['Content-Type'];
    if (!isAllowedHtmlContentType(contentTypeHeader)) {
      return {
        ok: false,
        status: 'blocked_by_policy',
        submittedUrl: rawUrl,
        normalizedUrl: initialValidation.normalizedUrl,
        finalUrl: currentUrl.href,
        httpStatus: response.status,
        contentType: contentTypeHeader?.split(';')[0]?.trim() || 'unknown',
        redirectChain,
        errorCode: 'UNSUPPORTED_CONTENT_TYPE',
        errorMessage: `Unsupported response content type ("${contentTypeHeader?.split(';')[0]?.trim() || 'unknown'}"). Only static HTML pages are inspected.`,
      };
    }

    const bodyText = response.body || '';
    if (!bodyText.trim()) {
      return {
        ok: false,
        status: 'failed',
        submittedUrl: rawUrl,
        normalizedUrl: initialValidation.normalizedUrl,
        finalUrl: currentUrl.href,
        httpStatus: response.status,
        contentType: contentTypeHeader?.split(';')[0]?.trim(),
        redirectChain,
        errorCode: 'EMPTY_HTML',
        errorMessage: 'Target webpage returned an empty HTML response with no content to extract.',
      };
    }

    return {
      ok: true,
      status: 'completed',
      submittedUrl: rawUrl,
      normalizedUrl: initialValidation.normalizedUrl,
      finalUrl: currentUrl.href,
      httpStatus: response.status,
      contentType: contentTypeHeader?.split(';')[0]?.trim() || 'text/html',
      html: bodyText.slice(0, MAX_HTML_EXTRACTION_CHARS),
      byteLength: response.byteLength,
      redirectChain,
      resolvedIp: dnsCheck.selectedIp,
      transportSecurityNote:
        response.transportMode === 'ip_pinned_socket'
          ? 'Retrieved via IP-pinned direct socket connection after DNS validation (zero DNS rebinding exposure, zero cookies/scripts).'
          : 'Retrieved after dual-pass DNS public-IP validation with manual redirect checks (zero cookies/scripts).',
    };
  }

  return {
    ok: false,
    status: 'blocked_by_policy',
    submittedUrl: rawUrl,
    normalizedUrl: initialValidation.normalizedUrl,
    redirectChain,
    errorCode: 'REDIRECT_LIMIT_EXCEEDED',
    errorMessage: `Exceeded maximum allowed redirect limit (${maxRedirects} hops).`,
  };
}
