import { ThreatIndicator, DetailedUrlAnalysis } from '../types';

const SUSPICIOUS_TLDS = new Set([
  'xyz', 'top', 'click', 'buzz', 'club', 'work', 'rest', 'vip', 'cc', 'tk', 'ml', 'ga', 'cf', 'gq', 'fit', 'icu', 'live', 'site', 'monster', 'agency'
]);

const URL_SHORTENERS = new Set([
  'bit.ly', 'tinyurl.com', 't.co', 'is.gd', 'buff.ly', 'ow.ly', 'rb.gy', 'cutt.ly', 'shorturl.at', 'tiny.cc', 'bl.ink'
]);

export interface ProtectedBrand {
  brand: string;
  official: string;
  aliases?: string[];
}

export const PROTECTED_BRANDS: ProtectedBrand[] = [
  { brand: 'sbi', official: 'sbi.co.in', aliases: ['statebankofindia'] },
  { brand: 'hdfc', official: 'hdfcbank.com' },
  { brand: 'icici', official: 'icicibank.com' },
  { brand: 'axis', official: 'axisbank.com', aliases: ['axisbank'] },
  { brand: 'paytm', official: 'paytm.com' },
  { brand: 'amazon', official: 'amazon.in', aliases: ['amazon.com'] },
  { brand: 'flipkart', official: 'flipkart.com' },
  { brand: 'incometax', official: 'incometax.gov.in' },
  { brand: 'cybercrime', official: 'cybercrime.gov.in' },
  { brand: 'uidai', official: 'uidai.gov.in' },
  { brand: 'epfindia', official: 'epfindia.gov.in' },
  { brand: 'indiapost', official: 'indiapost.gov.in' },
  { brand: 'google', official: 'google.com' },
  { brand: 'netflix', official: 'netflix.com' },
  { brand: 'gov.in', official: 'gov.in' },
];

const IPV4_REGEX = /^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$/;
const OBFUSCATED_IPV4_AUTHORITY_REGEX = /^(?:0x[0-9a-f]+|0[0-7]+|\d{7,})(?:\.(?:0x[0-9a-f]+|0[0-7]+|\d+)){0,3}$/i;

const MULTI_PART_PUBLIC_SUFFIXES = new Set([
  'co.in', 'gov.in', 'nic.in', 'ac.in', 'org.in', 'net.in', 'res.in',
  'co.uk', 'org.uk', 'gov.uk', 'ac.uk', 'com.au', 'co.jp', 'com.sg',
]);

const REDIRECT_QUERY_KEYS = new Set([
  'redirect', 'redirect_uri', 'redirect_url', 'next', 'url', 'target',
  'return', 'returnurl', 'return_url', 'goto', 'dest', 'destination', 'continue', 'callback',
]);

const HIGH_RISK_LURE_PATH_REGEX =
  /(?:kyc[-_]?update|update[-_]?kyc|pan[-_]?(?:update|verify|link)|aadhaar[-_]?(?:update|verify)|account[-_]?(?:suspended|blocked|unlock)|webscr|verify[-_]?otp|\.apk(?:$|\?))/i;

const SUSPICIOUS_QUERY_PARAM_REGEX =
  /(?:otp|cvv|pin|password|passwd|session_hijack|kyc_token)/i;

function extractRegisteredDomain(hostname: string, isIp: boolean): { registeredDomain: string; subdomainDepth: number } {
  if (isIp || !hostname.includes('.')) {
    return { registeredDomain: hostname, subdomainDepth: 0 };
  }
  const parts = hostname.split('.').filter(Boolean);
  if (parts.length <= 2) {
    return { registeredDomain: hostname, subdomainDepth: 0 };
  }
  const lastTwo = `${parts[parts.length - 2]}.${parts[parts.length - 1]}`;
  if (MULTI_PART_PUBLIC_SUFFIXES.has(lastTwo) && parts.length >= 3) {
    const reg = `${parts[parts.length - 3]}.${lastTwo}`;
    return { registeredDomain: reg, subdomainDepth: Math.max(0, parts.length - 3) };
  }
  return { registeredDomain: lastTwo, subdomainDepth: Math.max(0, parts.length - 2) };
}

/**
 * Calculates Levenshtein distance between two strings
 */
function levenshteinDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));

  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (a[i - 1] === b[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1];
      } else {
        dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
      }
    }
  }

  return dp[m][n];
}

/**
 * Canonicalizes character substitutions for visual homoglyph / typosquatting detection
 * e.g. amaz0n -> amazon, paytmm -> paytm, icic1 -> icici
 */
function canonicalizeLookalikeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/0/g, 'o')
    .replace(/1/g, 'l')
    .replace(/3/g, 'e')
    .replace(/5/g, 's')
    .replace(/8/g, 'b')
    .replace(/vv/g, 'w')
    .replace(/rn/g, 'm');
}

/**
 * Detects lookalike domains via typosquatting, character substitutions, and Levenshtein distance
 */
function checkLookalikeDomain(hostname: string): {
  isLookalike: boolean;
  brandMatch?: ProtectedBrand;
  similarity?: number;
  explanation?: string;
} {
  const cleanHost = hostname.toLowerCase();

  for (const item of PROTECTED_BRANDS) {
    const isOfficial = cleanHost === item.official || cleanHost.endsWith('.' + item.official);
    if (isOfficial) {
      continue;
    }

    // 1. Direct brand substring in host (e.g. sbi-verification.top, incometax.attacker.xyz)
    if (cleanHost.includes(item.brand)) {
      return {
        isLookalike: true,
        brandMatch: item,
        similarity: 0.95,
        explanation: `Hostname "${cleanHost}" contains brand name "${item.brand.toUpperCase()}" but does not belong to the official registered domain "${item.official}".`,
      };
    }

    // 2. Character substitution canonicalization (e.g. amaz0n -> amazon, g00gle -> google)
    const hostLabels = cleanHost.split('.');
    for (const label of hostLabels) {
      const canonicalLabel = canonicalizeLookalikeText(label);
      if (canonicalLabel.includes(item.brand) && !label.includes(item.brand)) {
        return {
          isLookalike: true,
          brandMatch: item,
          similarity: 0.9,
          explanation: `Hostname label "${label}" uses character substitution (e.g., number '0' for letter 'o') resembling "${item.brand.toUpperCase()}" (${item.official}).`,
        };
      }

      // 3. Levenshtein edit distance for typosquatting (e.g. paytmm, amzon)
      if (item.brand.length >= 4) {
        const dist = levenshteinDistance(label, item.brand);
        if (dist === 1 && Math.abs(label.length - item.brand.length) <= 1) {
          return {
            isLookalike: true,
            brandMatch: item,
            similarity: 0.85,
            explanation: `Hostname label "${label}" is a single-character typosquat of "${item.brand.toUpperCase()}" (official: ${item.official}).`,
          };
        }
      }
    }
  }

  return { isLookalike: false };
}

/**
 * Comprehensive static structural URL analysis without network calls.
 */
export function analyzeUrlStructure(rawUrl: string): DetailedUrlAnalysis {
  let urlString = rawUrl.trim();
  const structuralFindings: string[] = [];

  let parsed: URL | null = null;
  let parsingStatus: DetailedUrlAnalysis['parsingStatus'] = 'valid';
  let explicitScheme = '';

  const nonAuthoritySchemeMatch = urlString.match(/^([a-zA-Z][a-zA-Z0-9+.-]*):(.*)$/);
  if (urlString.includes('://')) {
    const scheme = urlString.split('://')[0].toLowerCase();
    explicitScheme = scheme;
    if (!/^[a-z][a-z0-9+.-]*$/.test(scheme)) {
      parsingStatus = 'malformed';
    } else if (!['http', 'https', 'ftp'].includes(scheme)) {
      parsingStatus = 'unsupported_protocol';
    }
  } else if (
    nonAuthoritySchemeMatch &&
    ['javascript', 'data', 'vbscript', 'file', 'blob', 'about', 'mailto', 'tel'].includes(
      nonAuthoritySchemeMatch[1].toLowerCase()
    )
  ) {
    explicitScheme = nonAuthoritySchemeMatch[1].toLowerCase();
    parsingStatus = 'unsupported_protocol';
  } else {
    urlString = 'https://' + urlString;
  }

  // Extract raw authority segment prior to normalization to catch encoded hosts or integer/hex IP tricks
  let rawAuthority = '';
  const schemeIdx = urlString.indexOf('://');
  if (schemeIdx >= 0) {
    const afterScheme = urlString.slice(schemeIdx + 3);
    rawAuthority = afterScheme.split(/[/?#]/)[0] || '';
  }

  if (parsingStatus === 'valid') {
    try {
      parsed = new URL(urlString);
      if (
        !parsed.hostname ||
        parsed.hostname.includes('!') ||
        parsed.hostname.includes(' ') ||
        parsed.hostname.startsWith(':')
      ) {
        parsingStatus = 'malformed';
      }
    } catch {
      parsingStatus = 'malformed';
    }
  }

  if (parsingStatus === 'unsupported_protocol') {
    return {
      rawUrl,
      parsedHostname: 'unsupported_scheme',
      protocol: explicitScheme || 'unknown',
      path: '',
      searchParams: '',
      isIpAddress: false,
      isIpv6Address: false,
      isShortener: false,
      hasAuthSyntax: false,
      hasExcessiveSubdomains: false,
      structuralFindings: [
        `Unsupported or potentially unsafe URI scheme "${explicitScheme}:" detected instead of HTTP/HTTPS.`,
      ],
      parsingStatus: 'unsupported_protocol',
      limitations: ['Only HTTP and HTTPS web addresses are supported for website content inspection.'],
    };
  }

  if (!parsed || parsingStatus === 'malformed') {
    return {
      rawUrl,
      parsedHostname: 'unparseable',
      protocol: 'unknown',
      path: '',
      searchParams: '',
      isIpAddress: false,
      isIpv6Address: false,
      isShortener: false,
      hasAuthSyntax: false,
      hasExcessiveSubdomains: false,
      structuralFindings: ['Malformed or invalid URL syntax'],
      parsingStatus: 'malformed',
      limitations: ['URL could not be parsed according to standard WHATWG URL standards.'],
    };
  }

  const hostname = parsed.hostname.toLowerCase().replace(/\.$/, '');
  const protocol = parsed.protocol.replace(':', '');
  const port = parsed.port || undefined;
  const path = parsed.pathname || '/';
  const searchParams = parsed.search || '';

  const isIpv4Address = IPV4_REGEX.test(hostname);
  const isIpv6Address = hostname.startsWith('[') && hostname.endsWith(']');
  const isIpAddress = isIpv4Address || isIpv6Address;

  const rawHostOnly = rawAuthority.includes('@')
    ? rawAuthority.split('@').slice(1).join('@')
    : rawAuthority;
  const rawHostWithoutPort = rawHostOnly.startsWith('[')
    ? rawHostOnly
    : rawHostOnly.split(':')[0] || '';

  const hasObfuscatedHostIp = OBFUSCATED_IPV4_AUTHORITY_REGEX.test(rawHostWithoutPort) && !isIpv4Address;
  if (isIpv4Address) {
    structuralFindings.push('Raw IPv4 address used directly as hostname instead of a registered domain.');
  } else if (isIpv6Address) {
    structuralFindings.push('Raw IPv6 literal address used directly as hostname instead of a registered domain.');
  }
  if (hasObfuscatedHostIp) {
    structuralFindings.push('Obfuscated numeric/hex/octal IP encoding detected in authority segment.');
  }

  const { registeredDomain, subdomainDepth } = extractRegisteredDomain(hostname, isIpAddress);
  const isShortener = URL_SHORTENERS.has(hostname);
  if (isShortener) {
    structuralFindings.push(`Known URL shortening service (${hostname}) disguising true destination.`);
  }

  const hasAuthSyntax = !!parsed.username || rawAuthority.includes('@');
  if (hasAuthSyntax) {
    structuralFindings.push('Embedded authentication "@" syntax used to create visual misdirection.');
  }

  const hostParts = hostname.split('.').filter(Boolean);
  const tld = hostParts.length > 1 ? hostParts[hostParts.length - 1] : '';
  let suspiciousTld: string | undefined;
  if (tld && SUSPICIOUS_TLDS.has(tld) && !isIpAddress) {
    suspiciousTld = tld;
    structuralFindings.push(`High-abuse top-level domain (.${tld}) commonly leveraged in fraudulent campaigns.`);
  }

  const hasExcessiveSubdomains = subdomainDepth >= 2 && hostParts.length >= 4 && !isIpAddress;
  if (hasExcessiveSubdomains) {
    structuralFindings.push(
      `Excessive subdomain hierarchy (${hostParts.length} labels, ${subdomainDepth} subdomain level(s)) potentially obscuring registered domain "${registeredDomain}".`
    );
  }

  // Punycode IDN homograph check
  const hasPunycode = hostParts.some((label) => label.startsWith('xn--'));
  if (hasPunycode) {
    structuralFindings.push('Internationalized Punycode ("xn--") domain detected; inspect closely for visual homograph spoofing.');
  }

  // Double/obfuscated URL encoding check
  const hasObfuscatedEncoding =
    rawHostWithoutPort.includes('%') ||
    /%25[0-9a-f]{2}|%00/i.test(rawUrl) ||
    /%2f/i.test(searchParams);
  if (hasObfuscatedEncoding) {
    structuralFindings.push('Obfuscated URL percent-encoding (double encoding, encoded slashes, or encoded host characters) detected.');
  }

  // Unusual hostname structure
  const hasExcessiveHyphens = hostParts.some((l) => l.split('-').length >= 4);
  if (hasExcessiveHyphens || hostname.length > 60) {
    structuralFindings.push('Unusual hostname structure (excessive hyphenation or abnormal length).');
  }

  // Suspicious path segments (documented cleanly in diagnostics)
  const suspiciousPathSegments: string[] = [];
  const pathMatch = path.match(HIGH_RISK_LURE_PATH_REGEX);
  if (pathMatch) {
    suspiciousPathSegments.push(pathMatch[0]);
    structuralFindings.push(`Deceptive or high-sensitivity path keyword "${pathMatch[0]}" detected in URL path.`);
  }

  // Suspicious query & redirect parameters
  const suspiciousQueryParams: string[] = [];
  const redirectParams: string[] = [];
  const embeddedUrlsInQueryOrPath: string[] = [];

  for (const [key, val] of parsed.searchParams.entries()) {
    const lowerKey = key.toLowerCase();
    const decodedVal = val.trim();
    const hasEmbeddedScheme = /^(?:https?:\/\/|\/\/)/i.test(decodedVal) || /https?%3a/i.test(decodedVal);

    if (REDIRECT_QUERY_KEYS.has(lowerKey) && hasEmbeddedScheme) {
      redirectParams.push(`${key}=${decodedVal.slice(0, 80)}`);
      embeddedUrlsInQueryOrPath.push(decodedVal.slice(0, 100));
    } else if (SUSPICIOUS_QUERY_PARAM_REGEX.test(lowerKey) || SUSPICIOUS_QUERY_PARAM_REGEX.test(decodedVal)) {
      suspiciousQueryParams.push(`${key}=${decodedVal.slice(0, 60)}`);
    } else if (hasEmbeddedScheme) {
      embeddedUrlsInQueryOrPath.push(decodedVal.slice(0, 100));
    }
  }

  if (redirectParams.length > 0) {
    structuralFindings.push(`Redirect parameter embedding external target detected (${redirectParams[0]}).`);
  }
  if (suspiciousQueryParams.length > 0) {
    structuralFindings.push(`Sensitive credential/KYC query parameters detected (${suspiciousQueryParams.join(', ')}).`);
  }

  // Check if brand is in PATH or QUERY rather than HOSTNAME (Test F)
  let brandInPath: DetailedUrlAnalysis['brandInPath'];
  const fullPathAndQuery = (path + searchParams).toLowerCase();
  for (const item of PROTECTED_BRANDS) {
    const isOfficialHost = hostname === item.official || hostname.endsWith('.' + item.official);
    if (!isOfficialHost) {
      // Check if brand word appears in path or query
      const brandRegex = new RegExp(`(?:/|\\b|_|-)${item.brand}(?:/|\\b|_|-)`, 'i');
      if (brandRegex.test(fullPathAndQuery)) {
        brandInPath = {
          brand: item.brand,
          official: item.official,
        };
        structuralFindings.push(
          `Brand token "${item.brand.toUpperCase()}" appears in path/query, while true hosting domain is "${hostname}".`
        );
        break;
      }
    }
  }

  // Lookalike domain analysis (Test E)
  let lookalikeDetected: DetailedUrlAnalysis['lookalikeDetected'];
  const lookalikeRes = checkLookalikeDomain(hostname);
  if (lookalikeRes.isLookalike && lookalikeRes.brandMatch) {
    lookalikeDetected = {
      brand: lookalikeRes.brandMatch.brand,
      official: lookalikeRes.brandMatch.official,
      similarity: lookalikeRes.similarity || 0.9,
      explanation: lookalikeRes.explanation || 'Resembles legitimate domain',
    };
    structuralFindings.push(lookalikeRes.explanation || 'Lookalike brand typosquatting detected.');
  }

  return {
    rawUrl,
    normalizedUrl: parsed.href,
    parsedHostname: hostname,
    registeredDomain,
    subdomainDepth,
    protocol,
    port,
    path,
    searchParams,
    isIpAddress,
    isIpv6Address,
    isShortener,
    hasAuthSyntax,
    hasExcessiveSubdomains,
    hasPunycode,
    hasObfuscatedEncoding,
    suspiciousTld,
    suspiciousPathSegments,
    suspiciousQueryParams,
    redirectParams,
    embeddedUrlsInQueryOrPath,
    brandInPath,
    lookalikeDetected,
    structuralFindings,
    parsingStatus: 'valid',
    limitations: [
      'Passive URL analysis runs locally without sending any network request to the target website.',
      'Domain registration WHOIS data and TLS certificates are not queried during passive parsing.',
    ],
  };
}

/**
 * Evaluates URL threat indicators from static structure.
 */
export function evaluateUrlRules(rawUrl: string): ThreatIndicator[] {
  const indicators: ThreatIndicator[] = [];
  const analysis = analyzeUrlStructure(rawUrl);

  if (analysis.parsingStatus === 'unsupported_protocol') {
    indicators.push({
      ruleId: 'RULE_URL_UNSUPPORTED_PROTOCOL',
      title: `Unsupported or Unsafe URL Scheme (${analysis.protocol}:)`,
      category: 'url',
      weight: 25,
      severity: 'high',
      sourceLayer: 'url_structure',
      location: 'URL Scheme',
      matchedEvidence: rawUrl,
      explanation: `The URL uses the "${analysis.protocol}:" scheme rather than standard HTTP/HTTPS web navigation. Schemes like javascript:, data:, or file: can execute inline scripts or access local resources.`,
      whyItMatters: 'Non-HTTP schemes are frequently abused in phishing payloads and cross-site scripting lures.',
      recommendation: 'Do not open or paste non-HTTP/HTTPS links into browser address bars.',
    });
    return indicators;
  }

  if (analysis.parsingStatus === 'malformed') {
    indicators.push({
      ruleId: 'RULE_URL_MALFORMED',
      title: 'Malformed or Unparseable URL',
      category: 'url',
      weight: 15,
      severity: 'moderate',
      sourceLayer: 'url_structure',
      location: 'URL Syntax',
      matchedEvidence: rawUrl,
      explanation: 'The provided web address is malformed or uses an invalid format.',
      recommendation: 'Do not attempt to visit malformed links as they may leverage encoding tricks.',
    });
    return indicators;
  }

  // 1. IP Address Host
  if (analysis.isIpAddress) {
    indicators.push({
      ruleId: 'RULE_URL_IP_HOST',
      title: 'Direct IP Address Used as Hostname',
      category: 'url',
      weight: 30,
      severity: 'high',
      sourceLayer: 'url_structure',
      location: 'Hostname',
      matchedEvidence: analysis.parsedHostname,
      explanation:
        'The URL uses a raw numeric IP address instead of a registered domain name. Legitimate consumer banks and government agencies always operate under named domain certificates.',
      whyItMatters: 'Attackers host temporary phishing kits directly on raw cloud/compromised IP addresses to evade domain-reputation filters.',
      recommendation: 'Do not access banking, government, or email services hosted directly on raw IP addresses.',
    });
  }

  // 2. Embedded Auth Syntax (@)
  if (analysis.hasAuthSyntax) {
    indicators.push({
      ruleId: 'RULE_URL_EMBED_AUTH',
      title: 'Embedded Authentication Syntax (@ Symbol Abuse)',
      category: 'url',
      weight: 35,
      severity: 'critical',
      sourceLayer: 'url_structure',
      location: 'URL Authority',
      matchedEvidence: `@${analysis.parsedHostname}`,
      explanation:
        'The URL uses the "@" syntax (e.g., https://bank.com@attacker.com) to visually deceive users into thinking they are visiting the legitimate prefix.',
      whyItMatters: 'Browsers navigate strictly to the domain after "@", making trusted prefixes before "@" purely visual decoys.',
      recommendation: 'Avoid this link completely. Modern browsers interpret the prefix before "@" as username, navigating to the attacker domain.',
    });
  }

  // 3. Non-standard web port
  if (analysis.port && analysis.port !== '80' && analysis.port !== '443' && analysis.port !== '8080') {
    indicators.push({
      ruleId: 'RULE_URL_PORT',
      title: `Non-Standard Web Port (Port ${analysis.port})`,
      category: 'url',
      weight: 20,
      severity: 'moderate',
      sourceLayer: 'url_structure',
      location: 'URL Port',
      matchedEvidence: `:${analysis.port}`,
      explanation: `The URL connects through port ${analysis.port} instead of standard HTTPS (443) or HTTP (80). Malicious servers frequently host portals on obscure ports.`,
      recommendation: 'Exercise high caution. Legitimate financial institutions do not route users through obscure custom ports.',
    });
  }

  // 4. Suspicious TLD
  if (analysis.suspiciousTld) {
    indicators.push({
      ruleId: 'RULE_URL_SUSP_TLD',
      title: `Suspicious High-Risk Top-Level Domain (.${analysis.suspiciousTld})`,
      category: 'url',
      weight: 25,
      severity: 'high',
      sourceLayer: 'url_structure',
      location: 'Top-Level Domain',
      matchedEvidence: `.${analysis.suspiciousTld}`,
      explanation: `The domain uses .${analysis.suspiciousTld}, a top-level domain frequently exploited in phishing campaigns due to low acquisition costs and lenient abuse controls.`,
      recommendation: `Check whether the legitimate company actually operates under .${analysis.suspiciousTld}. Most Indian organizations use .com, .in, or .gov.in.`,
    });
  }

  // 5. Excessive Subdomains
  if (analysis.hasExcessiveSubdomains) {
    indicators.push({
      ruleId: 'RULE_URL_SUBDOMAINS',
      title: 'Excessive Subdomain Nesting',
      category: 'url',
      weight: 15,
      severity: 'moderate',
      sourceLayer: 'url_structure',
      location: 'Subdomain Hierarchy',
      matchedEvidence: analysis.parsedHostname,
      explanation:
        'The URL has deep subdomain levels (e.g., login.security.update.domain.com). Attackers nest subdomains to push the real apex domain off the visible mobile address bar.',
      recommendation: 'Inspect the rightmost domain segment just before the TLD to identify the true owner of the domain.',
    });
  }

  // 6. URL Shortener
  if (analysis.isShortener) {
    indicators.push({
      ruleId: 'RULE_URL_SHORTENER',
      title: 'Obfuscated Link (URL Shortener)',
      category: 'url',
      weight: 20,
      severity: 'moderate',
      sourceLayer: 'url_structure',
      location: 'Hostname',
      matchedEvidence: analysis.parsedHostname,
      explanation:
        `The URL uses a public link-shortening service (${analysis.parsedHostname}) that masks the real destination host. Scammers use link shorteners to bypass automated SMS spam filters.`,
      recommendation: 'Do not click shortened links in unrequested SMS or chat messages without previewing the unshortened destination.',
    });
  }

  // 7. Punycode IDN Homograph Risk
  if (analysis.hasPunycode) {
    indicators.push({
      ruleId: 'RULE_URL_PUNYCODE',
      title: 'Internationalized Punycode Domain (IDN Homograph Risk)',
      category: 'url',
      weight: 25,
      severity: 'high',
      sourceLayer: 'url_structure',
      location: 'Hostname',
      matchedEvidence: analysis.parsedHostname,
      explanation:
        'The domain uses Punycode ("xn--") encoding to represent non-ASCII Unicode characters, a technique often abused to mimic trusted Latin domain names.',
      recommendation: 'Verify the exact ASCII punycode spelling carefully before trusting this website.',
    });
  }

  // 8. Obfuscated URL Encoding
  if (analysis.hasObfuscatedEncoding) {
    indicators.push({
      ruleId: 'RULE_URL_OBFUSCATION',
      title: 'Obfuscated URL Percent-Encoding Detected',
      category: 'url',
      weight: 20,
      severity: 'moderate',
      sourceLayer: 'url_structure',
      location: 'URL Encoding',
      matchedEvidence: rawUrl.slice(0, 120),
      explanation:
        'The URL contains double-encoded sequences (%25) or encoded characters within the host/path structure designed to evade naive security checks.',
      recommendation: 'Do not follow heavily percent-encoded links from unsolicited messages.',
    });
  }

  // 9. Redirect Parameter Misdirection
  if (analysis.redirectParams && analysis.redirectParams.length > 0) {
    indicators.push({
      ruleId: 'RULE_URL_REDIRECT_PARAM',
      title: 'External Redirect Query Parameter Detected',
      category: 'url',
      weight: 20,
      severity: 'moderate',
      sourceLayer: 'url_structure',
      location: 'Query Parameters',
      matchedEvidence: analysis.redirectParams[0],
      explanation:
        'A query parameter embeds another external URL redirect target. Attackers abuse open redirects on reputable sites or tracking links to silently forward victims to phishing pages.',
      recommendation: 'Inspect the embedded destination URL carefully before clicking links containing redirect parameters.',
    });
  }

  // 10. Lookalike Domain / Typosquatting (Test E)
  if (analysis.lookalikeDetected) {
    indicators.push({
      ruleId: 'RULE_URL_LOOKALIKE',
      title: `Brand Impersonation / Typosquatting (${analysis.lookalikeDetected.brand.toUpperCase()})`,
      category: 'url',
      weight: 35,
      severity: 'high',
      sourceLayer: 'url_structure',
      dedupeGroup: `brand_spoof_${analysis.lookalikeDetected.brand}`,
      location: 'Hostname',
      matchedEvidence: analysis.parsedHostname,
      explanation: analysis.lookalikeDetected.explanation,
      recommendation: `Never enter passwords or OTPs on this website. Access the genuine service only at "${analysis.lookalikeDetected.official}".`,
    });
  }

  // 11. Brand Name in Path but not Hostname (Test F)
  if (analysis.brandInPath && !analysis.lookalikeDetected) {
    indicators.push({
      ruleId: 'RULE_URL_BRAND_IN_PATH',
      title: `Brand Misdirection in URL Path (${analysis.brandInPath.brand.toUpperCase()})`,
      category: 'url',
      weight: 25,
      severity: 'moderate',
      sourceLayer: 'url_structure',
      dedupeGroup: `brand_path_${analysis.brandInPath.brand}`,
      location: 'URL Path / Query',
      matchedEvidence: analysis.path,
      explanation:
        `The URL path contains the brand name "${analysis.brandInPath.brand.toUpperCase()}", but the actual hosting domain is "${analysis.parsedHostname}". Attackers frequently place trusted brand names in the subfolder or query path of unverified cloud storage or file-hosting providers to deceive victims.`,
      recommendation:
        `Do not treat this website as an official portal of ${analysis.brandInPath.brand.toUpperCase()}. The site is hosted by "${analysis.parsedHostname}", not ${analysis.brandInPath.official}.`,
    });
  }

  return indicators;
}
