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

  // Check if raw URL contains a scheme separator with malformed protocol
  if (urlString.includes('://')) {
    const scheme = urlString.split('://')[0].toLowerCase();
    if (!['http', 'https', 'ftp'].includes(scheme)) {
      parsingStatus = 'malformed';
    }
  } else {
    urlString = 'https://' + urlString;
  }

  if (parsingStatus !== 'malformed') {
    try {
      parsed = new URL(urlString);
      if (!parsed.hostname || parsed.hostname.includes('!') || parsed.hostname.includes(' ') || parsed.hostname.startsWith(':')) {
        parsingStatus = 'malformed';
      }
    } catch {
      parsingStatus = 'malformed';
    }
  }

  if (!parsed || parsingStatus === 'malformed') {
    return {
      rawUrl,
      parsedHostname: 'unparseable',
      protocol: 'unknown',
      path: '',
      searchParams: '',
      isIpAddress: false,
      isShortener: false,
      hasAuthSyntax: false,
      hasExcessiveSubdomains: false,
      structuralFindings: ['Malformed or invalid URL syntax'],
      parsingStatus: 'malformed',
      limitations: ['URL could not be parsed according to standard WHATWG URL standards.'],
    };
  }

  const hostname = parsed.hostname.toLowerCase();
  const protocol = parsed.protocol.replace(':', '');
  const port = parsed.port || undefined;
  const path = parsed.pathname || '/';
  const searchParams = parsed.search || '';

  const isIpAddress = IPV4_REGEX.test(hostname);
  if (isIpAddress) {
    structuralFindings.push('Raw IPv4 address used directly as hostname instead of a registered domain.');
  }

  const isShortener = URL_SHORTENERS.has(hostname);
  if (isShortener) {
    structuralFindings.push(`Known URL shortening service (${hostname}) disguising true destination.`);
  }

  const hasAuthSyntax = !!parsed.username;
  if (hasAuthSyntax) {
    structuralFindings.push('Embedded authentication "@" syntax used to create visual misdirection.');
  }

  const hostParts = hostname.split('.');
  const tld = hostParts[hostParts.length - 1];
  let suspiciousTld: string | undefined;
  if (SUSPICIOUS_TLDS.has(tld)) {
    suspiciousTld = tld;
    structuralFindings.push(`High-abuse top-level domain (.${tld}) commonly leveraged in fraudulent campaigns.`);
  }

  const hasExcessiveSubdomains = hostParts.length >= 4 && !isIpAddress;
  if (hasExcessiveSubdomains) {
    structuralFindings.push(`Excessive subdomain hierarchy (${hostParts.length} levels) potentially obscuring true root domain.`);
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
    parsedHostname: hostname,
    protocol,
    port,
    path,
    searchParams,
    isIpAddress,
    isShortener,
    hasAuthSyntax,
    hasExcessiveSubdomains,
    suspiciousTld,
    brandInPath,
    lookalikeDetected,
    structuralFindings,
    parsingStatus: 'valid',
    limitations: [
      'Static heuristic analysis only. No HTTP requests or live network lookups were dispatched.',
      'Domain registration WHOIS data and TLS certificates were not queried to preserve client privacy.',
    ],
  };
}

/**
 * Evaluates URL threat indicators from static structure.
 */
export function evaluateUrlRules(rawUrl: string): ThreatIndicator[] {
  const indicators: ThreatIndicator[] = [];
  const analysis = analyzeUrlStructure(rawUrl);

  if (analysis.parsingStatus === 'malformed') {
    indicators.push({
      ruleId: 'RULE_URL_MALFORMED',
      title: 'Malformed or Unparseable URL',
      category: 'url',
      weight: 15,
      severity: 'moderate',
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
      matchedEvidence: analysis.parsedHostname,
      explanation:
        'The URL uses a raw numeric IP address instead of a registered domain name. Legitimate consumer banks and government agencies always operate under named domain certificates.',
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
      matchedEvidence: `@${analysis.parsedHostname}`,
      explanation:
        'The URL uses the "@" syntax (e.g., https://bank.com@attacker.com) to visually deceive users into thinking they are visiting the legitimate prefix.',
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
      matchedEvidence: analysis.parsedHostname,
      explanation:
        `The URL uses a public link-shortening service (${analysis.parsedHostname}) that masks the real destination host. Scammers use link shorteners to bypass automated SMS spam filters.`,
      recommendation: 'Do not click shortened links in unrequested SMS or chat messages without previewing the unshortened destination.',
    });
  }

  // 7. Lookalike Domain / Typosquatting (Test E)
  if (analysis.lookalikeDetected) {
    indicators.push({
      ruleId: 'RULE_URL_LOOKALIKE',
      title: `Brand Impersonation / Typosquatting (${analysis.lookalikeDetected.brand.toUpperCase()})`,
      category: 'url',
      weight: 35,
      severity: 'high',
      matchedEvidence: analysis.parsedHostname,
      explanation: analysis.lookalikeDetected.explanation,
      recommendation: `Never enter passwords or OTPs on this website. Access the genuine service only at "${analysis.lookalikeDetected.official}".`,
    });
  }

  // 8. Brand Name in Path but not Hostname (Test F)
  if (analysis.brandInPath && !analysis.lookalikeDetected) {
    indicators.push({
      ruleId: 'RULE_URL_BRAND_IN_PATH',
      title: `Brand Misdirection in URL Path (${analysis.brandInPath.brand.toUpperCase()})`,
      category: 'url',
      weight: 25,
      severity: 'moderate',
      matchedEvidence: analysis.path,
      explanation:
        `The URL path contains the brand name "${analysis.brandInPath.brand.toUpperCase()}", but the actual hosting domain is "${analysis.parsedHostname}". Attackers frequently place trusted brand names in the subfolder or query path of unverified cloud storage or file-hosting providers to deceive victims.`,
      recommendation:
        `Do not treat this website as an official portal of ${analysis.brandInPath.brand.toUpperCase()}. The site is hosted by "${analysis.parsedHostname}", not ${analysis.brandInPath.official}.`,
    });
  }

  return indicators;
}
