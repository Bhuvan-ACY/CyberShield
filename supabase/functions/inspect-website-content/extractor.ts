import { parse, HTMLElement } from 'npm:node-html-parser@9.0.14';
import {
  ExtractedFormInputSummary,
  ExtractedFormSummary,
  ExtractedLinkSummary,
  ExtractedWebsiteContent,
  ExtractedWebsiteMetadata,
  WebsiteBrandReference,
  WebsiteInspectionExtraction,
} from './types.ts';

const MAX_VISIBLE_TEXT_CHARS = 12_000;
const MAX_HEADINGS = 40;
const MAX_PARAGRAPHS = 40;
const MAX_LABELS = 50;
const MAX_BUTTONS = 30;
const MAX_FORMS = 20;
const MAX_LINKS = 100;

const BLOCK_TAGS = new Set([
  'p', 'div', 'section', 'article', 'main', 'header', 'footer', 'aside', 'nav',
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'li', 'ul', 'ol', 'tr', 'td', 'th',
  'blockquote', 'pre', 'form', 'fieldset', 'label', 'button', 'br', 'hr', 'option',
]);

const SENSITIVE_INPUT_PATTERN =
  /(otp|one[\s_-]?time|verification[\s_-]?code|cvv|cvc|card[\s_-]?num|credit[\s_-]?card|debit[\s_-]?card|atm[\s_-]?pin|upi[\s_-]?pin|m[\s_-]?pin|mpin|aadhaar|pan[\s_-]?num|pan[\s_-]?card|account[\s_-]?num|ifsc|netbanking|passcode|password|pwd|secret)/i;

const PAYMENT_INPUT_PATTERN =
  /(cvv|cvc|card|credit|debit|expiry|exp[\s_-]?date|upi|vpa|ifsc|account[\s_-]?no|amount|bank)/i;

const SUSPICIOUS_TLDS = new Set([
  'xyz', 'top', 'click', 'buzz', 'club', 'work', 'rest', 'vip', 'cc', 'tk', 'ml', 'ga', 'cf', 'gq', 'fit', 'icu', 'live', 'site', 'monster', 'agency',
]);

const URL_SHORTENERS = new Set([
  'bit.ly', 'tinyurl.com', 't.co', 'is.gd', 'buff.ly', 'ow.ly', 'rb.gy', 'cutt.ly', 'shorturl.at', 'tiny.cc', 'bl.ink',
]);

const BRAND_TEXT_RULES = [
  {
    brand: 'SBI',
    officialDomain: 'sbi.co.in',
    officialDomainsAccepted: ['sbi.co.in', 'onlinesbi.sbi', 'onlinesbi.com'],
    pattern: /\b(?:state\s+bank\s+of\s+india|onlinesbi|yono\s+sbi|sbi\s+(?:bank|netbanking|kyc|yono))\b/i,
  },
  {
    brand: 'HDFC Bank',
    officialDomain: 'hdfcbank.com',
    officialDomainsAccepted: ['hdfcbank.com'],
    pattern: /\b(?:hdfc\s+bank|hdfcbank|hdfc\s+netbanking)\b/i,
  },
  {
    brand: 'ICICI Bank',
    officialDomain: 'icicibank.com',
    officialDomainsAccepted: ['icicibank.com'],
    pattern: /\b(?:icici\s+bank|icicibank|imobile\s+pay)\b/i,
  },
  {
    brand: 'Axis Bank',
    officialDomain: 'axisbank.com',
    officialDomainsAccepted: ['axisbank.com'],
    pattern: /\b(?:axis\s+bank|axisbank)\b/i,
  },
  {
    brand: 'Paytm',
    officialDomain: 'paytm.com',
    officialDomainsAccepted: ['paytm.com', 'paytmbank.com'],
    pattern: /\b(?:paytm)\b/i,
  },
  {
    brand: 'Amazon',
    officialDomain: 'amazon.in',
    officialDomainsAccepted: ['amazon.in', 'amazon.com'],
    pattern: /\b(?:amazon(?:\.in|\.com|\s+pay|\s+prime)?)\b/i,
  },
  {
    brand: 'Flipkart',
    officialDomain: 'flipkart.com',
    officialDomainsAccepted: ['flipkart.com'],
    pattern: /\b(?:flipkart)\b/i,
  },
  {
    brand: 'Income Tax Department',
    officialDomain: 'incometax.gov.in',
    officialDomainsAccepted: ['incometax.gov.in', 'incometaxindia.gov.in'],
    pattern: /\b(?:income\s+tax\s+(?:department|portal|e-filing|refund)|incometax\.gov\.in)\b/i,
  },
  {
    brand: 'UIDAI / Aadhaar',
    officialDomain: 'uidai.gov.in',
    officialDomainsAccepted: ['uidai.gov.in', 'myaadhaar.uidai.gov.in'],
    pattern: /\b(?:uidai|myaadhaar|unique\s+identification\s+authority)\b/i,
  },
  {
    brand: 'EPFO',
    officialDomain: 'epfindia.gov.in',
    officialDomainsAccepted: ['epfindia.gov.in'],
    pattern: /\b(?:epfo|epfindia|employees['’]?\s+provident\s+fund)\b/i,
  },
  {
    brand: 'India Post',
    officialDomain: 'indiapost.gov.in',
    officialDomainsAccepted: ['indiapost.gov.in'],
    pattern: /\b(?:india\s+post|indiapost)\b/i,
  },
  {
    brand: 'Google',
    officialDomain: 'google.com',
    officialDomainsAccepted: ['google.com', 'accounts.google.com'],
    pattern: /\b(?:google\s+(?:account|security|workspace|pay))\b/i,
  },
  {
    brand: 'Netflix',
    officialDomain: 'netflix.com',
    officialDomainsAccepted: ['netflix.com'],
    pattern: /\b(?:netflix)\b/i,
  },
];

const SHORT_PROTECTED_BRANDS = [
  { brand: 'sbi', official: 'sbi.co.in', aliases: ['onlinesbi.sbi'] },
  { brand: 'hdfc', official: 'hdfcbank.com', aliases: [] },
  { brand: 'icici', official: 'icicibank.com', aliases: [] },
  { brand: 'paytm', official: 'paytm.com', aliases: [] },
  { brand: 'amazon', official: 'amazon.in', aliases: ['amazon.com'] },
  { brand: 'flipkart', official: 'flipkart.com', aliases: [] },
  { brand: 'incometax', official: 'incometax.gov.in', aliases: [] },
  { brand: 'uidai', official: 'uidai.gov.in', aliases: [] },
  { brand: 'google', official: 'google.com', aliases: [] },
  { brand: 'netflix', official: 'netflix.com', aliases: [] },
];

export interface HtmlExtractionInput {
  html: string;
  submittedUrl: string;
  normalizedUrl: string;
  finalUrl: string;
  httpStatus: number;
  contentType: string;
  redirectChain: string[];
  retrievedAt?: string;
  byteLength?: number;
  transportSecurityNote?: string;
}

function cleanText(raw: string | undefined | null): string {
  if (!raw) return '';
  return raw.replace(/\s+/g, ' ').trim();
}

function extractSpacedVisibleText(rootEl: HTMLElement): string {
  const chunks: string[] = [];

  const walk = (node: { nodeType: number; rawTagName?: string; text?: string; childNodes?: unknown[] }) => {
    if (node.nodeType === 3) {
      const t = (node.text || '').replace(/\s+/g, ' ');
      if (t.trim()) chunks.push(t);
      return;
    }

    if (node.nodeType === 1) {
      const tag = (node.rawTagName || '').toLowerCase();
      if (BLOCK_TAGS.has(tag)) chunks.push(' ');
      if (Array.isArray(node.childNodes)) {
        for (const child of node.childNodes) {
          walk(child as typeof node);
        }
      }
      if (BLOCK_TAGS.has(tag)) chunks.push(' ');
    }
  };

  walk(rootEl);
  return chunks.join('').replace(/\s+/g, ' ').trim();
}

function collectVisibleBlocks(elements: HTMLElement[], limit: number, maxItemLen = 600): string[] {
  const seen = new Set<string>();
  const results: string[] = [];

  for (const el of elements) {
    if (results.length >= limit) break;
    const text = extractSpacedVisibleText(el);
    if (!text || text.length < 2) continue;
    const bounded = text.length > maxItemLen ? `${text.slice(0, maxItemLen)}...` : text;
    if (!seen.has(bounded)) {
      seen.add(bounded);
      results.push(bounded);
    }
  }
  return results;
}

function isDomainMatch(hostname: string, acceptedDomains: string[]): boolean {
  const host = hostname.toLowerCase().replace(/\.$/, '');
  return acceptedDomains.some((official) => host === official || host.endsWith(`.${official}`));
}

export function extractWebsiteSnapshotFromHtml(input: HtmlExtractionInput): WebsiteInspectionExtraction {
  const retrievedAt = input.retrievedAt || new Date().toISOString();
  const originalByteLength = input.byteLength ?? input.html.length;
  const partialWarnings: string[] = [];

  let finalParsed: URL;
  try {
    finalParsed = new URL(input.finalUrl || input.normalizedUrl || input.submittedUrl);
  } catch {
    return {
      submittedUrl: input.submittedUrl,
      normalizedUrl: input.normalizedUrl || input.submittedUrl,
      domain: 'unknown',
      status: 'failed',
      forms: [],
      passwordFieldCount: 0,
      sensitiveFieldCount: 0,
      links: [],
      externalLinkCount: 0,
      brandReferences: [],
      errorCode: 'HTML_PARSE_ERROR',
      errorMessage: 'Unable to parse target URL context after retrieval.',
    };
  }

  const pageDomain = finalParsed.hostname.toLowerCase().replace(/\.$/, '');

  let root: HTMLElement;
  try {
    root = parse(input.html, {
      lowerCaseTagName: true,
      comment: false,
      blockTextElements: {
        script: false,
        noscript: false,
        style: false,
      },
    });
  } catch {
    return {
      submittedUrl: input.submittedUrl,
      normalizedUrl: input.normalizedUrl,
      domain: pageDomain,
      status: 'failed',
      forms: [],
      passwordFieldCount: 0,
      sensitiveFieldCount: 0,
      links: [],
      externalLinkCount: 0,
      brandReferences: [],
      errorCode: 'HTML_PARSE_ERROR',
      errorMessage: 'Static HTML parser failed to process malformed response content.',
    };
  }

  for (const node of root.querySelectorAll('script, style, noscript, iframe, template, object, embed, svg')) {
    node.remove();
  }

  const title = cleanText(root.querySelector('title')?.text);
  const getMetaContent = (selector: string): string | undefined => {
    const val = cleanText(root.querySelector(selector)?.getAttribute('content'));
    return val || undefined;
  };

  const metaDescription = getMetaContent('meta[name="description"]') || '';
  const canonicalRaw = cleanText(root.querySelector('link[rel="canonical"]')?.getAttribute('href'));
  const htmlLang = cleanText(root.querySelector('html')?.getAttribute('lang')) || undefined;

  const metadata: ExtractedWebsiteMetadata = {
    title,
    metaDescription,
    canonicalUrl: canonicalRaw || undefined,
    language: htmlLang,
    openGraph: {
      title: getMetaContent('meta[property="og:title"]'),
      description: getMetaContent('meta[property="og:description"]'),
      siteName: getMetaContent('meta[property="og:site_name"]'),
      type: getMetaContent('meta[property="og:type"]'),
      url: getMetaContent('meta[property="og:url"]'),
    },
    httpStatus: input.httpStatus,
    contentType: input.contentType,
    finalUrl: finalParsed.href,
    redirectChain: input.redirectChain,
    retrievedAt,
    transportSecurityNote: input.transportSecurityNote,
  };

  const headings = collectVisibleBlocks(root.querySelectorAll('h1, h2, h3, h4, h5, h6'), MAX_HEADINGS, 300);
  const paragraphs = collectVisibleBlocks(root.querySelectorAll('p'), MAX_PARAGRAPHS, 800);
  const labels = collectVisibleBlocks(root.querySelectorAll('label'), MAX_LABELS, 200);

  const buttonTextSet = new Set<string>();
  const buttonTexts: string[] = [];
  for (const btn of root.querySelectorAll('button, [role="button"], input[type="submit"], input[type="button"]')) {
    if (buttonTexts.length >= MAX_BUTTONS) break;
    const rawBtnText = btn.tagName === 'INPUT' ? cleanText(btn.getAttribute('value')) : cleanText(btn.text);
    if (rawBtnText && !buttonTextSet.has(rawBtnText)) {
      buttonTextSet.add(rawBtnText);
      buttonTexts.push(rawBtnText.slice(0, 120));
    }
  }

  const bodyEl = root.querySelector('body') || root;
  const fullBodyText = extractSpacedVisibleText(bodyEl);
  const truncated = fullBodyText.length > MAX_VISIBLE_TEXT_CHARS;
  const mainVisibleText = truncated ? fullBodyText.slice(0, MAX_VISIBLE_TEXT_CHARS) : fullBodyText;

  if (!mainVisibleText && headings.length === 0) {
    partialWarnings.push(
      'No static visible HTML body text was found (page may rely on JavaScript rendering, which CyberShield does not execute).'
    );
  }

  const content: ExtractedWebsiteContent = {
    mainVisibleText,
    headings,
    paragraphs,
    labels,
    buttonTexts,
    truncated,
    originalByteLength,
    extractionNotice:
      'Static HTML snapshot only. Scripts, event handlers, iframes, external CSS/images, and dynamic client-rendered DOM were NOT executed or loaded.',
  };

  const labelByFor = new Map<string, string>();
  for (const lbl of root.querySelectorAll('label[for]')) {
    const forId = lbl.getAttribute('for');
    const txt = cleanText(lbl.text);
    if (forId && txt) labelByFor.set(forId, txt.slice(0, 120));
  }

  const forms: ExtractedFormSummary[] = [];
  let totalPasswordFields = 0;
  let totalSensitiveFields = 0;

  for (const formEl of root.querySelectorAll('form')) {
    if (forms.length >= MAX_FORMS) break;

    const rawAction = cleanText(formEl.getAttribute('action'));
    const method = (cleanText(formEl.getAttribute('method')) || 'GET').toUpperCase();

    let isCrossOriginAction = false;
    let resolvedActionDomain: string | undefined;

    if (rawAction && !rawAction.startsWith('#') && !/^javascript:/i.test(rawAction)) {
      try {
        const actionUrl = new URL(rawAction, finalParsed.href);
        resolvedActionDomain = actionUrl.hostname.toLowerCase().replace(/\.$/, '');
        if (resolvedActionDomain && resolvedActionDomain !== pageDomain) {
          isCrossOriginAction = true;
        }
      } catch {
        // Keep unparseable action string safely
      }
    }

    const inputs: ExtractedFormInputSummary[] = [];
    let formHasPassword = false;
    let formHasSensitive = false;

    for (const inp of formEl.querySelectorAll('input, select, textarea')) {
      const tagName = inp.tagName.toLowerCase();
      const inputType = (cleanText(inp.getAttribute('type')) || (tagName === 'input' ? 'text' : tagName)).toLowerCase();
      const inputName = cleanText(inp.getAttribute('name')) || undefined;
      const inputId = cleanText(inp.getAttribute('id'));
      const placeholder = cleanText(inp.getAttribute('placeholder'));
      const associatedLabel =
        (inputId ? labelByFor.get(inputId) : undefined) ||
        cleanText(inp.closest('label')?.text) ||
        placeholder ||
        undefined;

      const combinedMeta = `${inputType} ${inputName || ''} ${associatedLabel || ''}`;
      const isPassword = inputType === 'password';
      const isSensitive = isPassword || SENSITIVE_INPUT_PATTERN.test(combinedMeta) || PAYMENT_INPUT_PATTERN.test(combinedMeta);

      if (isPassword) {
        formHasPassword = true;
        totalPasswordFields++;
      }
      if (isSensitive) {
        formHasSensitive = true;
        totalSensitiveFields++;
      }

      inputs.push({
        type: inputType,
        name: inputName,
        label: associatedLabel ? associatedLabel.slice(0, 100) : undefined,
        isSensitive,
      });
    }

    forms.push({
      action: rawAction || undefined,
      method,
      hasPasswordField: formHasPassword,
      hasPaymentOrSensitiveField: formHasSensitive,
      isCrossOriginAction,
      resolvedActionDomain,
      inputs,
    });
  }

  const orphanPasswords = root.querySelectorAll('input[type="password"]').filter((el) => !el.closest('form'));
  if (orphanPasswords.length > 0) {
    totalPasswordFields += orphanPasswords.length;
    totalSensitiveFields += orphanPasswords.length;
  }

  const links: ExtractedLinkSummary[] = [];
  let externalLinkCount = 0;

  for (const anchor of root.querySelectorAll('a[href]')) {
    if (links.length >= MAX_LINKS) break;
    const rawHref = cleanText(anchor.getAttribute('href'));
    if (!rawHref || rawHref === '#') continue;

    const anchorText = cleanText(anchor.text).slice(0, 140) || '(no link text)';
    const suspiciousFlags: string[] = [];

    if (/^(?:javascript|data|vbscript):/i.test(rawHref)) {
      suspiciousFlags.push('Inline executable/data URI scheme');
      links.push({
        text: anchorText,
        href: rawHref.slice(0, 200),
        isRelative: false,
        isExternal: false,
        suspiciousFlags,
      });
      continue;
    }

    const isRelative =
      !/^https?:\/\//i.test(rawHref) &&
      !rawHref.startsWith('//') &&
      !/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(rawHref);

    let resolvedUrl: string | undefined;
    let targetHost: string | undefined;
    let isExternal = false;

    try {
      const parsedLink = new URL(rawHref, finalParsed.href);
      resolvedUrl = parsedLink.href;
      targetHost = parsedLink.hostname.toLowerCase().replace(/\.$/, '');
      isExternal = Boolean(targetHost && targetHost !== pageDomain);

      if (parsedLink.protocol === 'http:' || parsedLink.protocol === 'https:') {
        const tld = targetHost.split('.').pop() || '';
        if (/^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$/.test(targetHost) || targetHost.startsWith('[')) {
          suspiciousFlags.push('Raw IP hostname');
        }
        if (parsedLink.username) suspiciousFlags.push('Embedded "@" syntax');
        if (SUSPICIOUS_TLDS.has(tld)) suspiciousFlags.push(`High-risk TLD (.${tld})`);
        if (URL_SHORTENERS.has(targetHost)) suspiciousFlags.push('URL shortener');
        for (const pb of SHORT_PROTECTED_BRANDS) {
          const official = isDomainMatch(targetHost, [pb.official, ...pb.aliases]);
          if (!official && targetHost.includes(pb.brand)) {
            suspiciousFlags.push(`Possible lookalike of ${pb.brand.toUpperCase()}`);
            break;
          }
        }
      }
    } catch {
      suspiciousFlags.push('Malformed link target');
    }

    if (isExternal) externalLinkCount++;

    links.push({
      text: anchorText,
      href: rawHref.slice(0, 260),
      resolvedUrl,
      isRelative,
      isExternal,
      hostname: targetHost,
      suspiciousFlags,
    });
  }

  const brandReferences: WebsiteBrandReference[] = [];
  const seenBrands = new Set<string>();

  const checkSourceForBrands = (
    textSource: string | undefined,
    sourceKind: WebsiteBrandReference['source']
  ) => {
    if (!textSource) return;
    for (const rule of BRAND_TEXT_RULES) {
      const match = textSource.match(rule.pattern);
      if (match) {
        const key = `${rule.brand}:${sourceKind}`;
        if (seenBrands.has(key)) continue;
        seenBrands.add(key);

        brandReferences.push({
          brand: rule.brand,
          officialDomain: rule.officialDomain,
          source: sourceKind,
          matchedText: match[0],
          matchesHostname: isDomainMatch(pageDomain, rule.officialDomainsAccepted),
        });
      }
    }

    if (sourceKind === 'title' || sourceKind === 'open_graph') {
      for (const pb of SHORT_PROTECTED_BRANDS) {
        const match = textSource.match(new RegExp(`\\b${pb.brand}\\b`, 'i'));
        if (match) {
          const upper = pb.brand.toUpperCase();
          const alreadyListed = brandReferences.some(
            (b) => b.officialDomain === pb.official && b.source === sourceKind
          );
          if (!alreadyListed) {
            brandReferences.push({
              brand: upper,
              officialDomain: pb.official,
              source: sourceKind,
              matchedText: match[0],
              matchesHostname: isDomainMatch(pageDomain, [pb.official, ...pb.aliases]),
            });
          }
        }
      }
    }
  };

  checkSourceForBrands(title, 'title');
  checkSourceForBrands(metadata.openGraph.siteName || metadata.openGraph.title, 'open_graph');
  checkSourceForBrands(metaDescription, 'meta');
  checkSourceForBrands(mainVisibleText, 'visible_text');

  return {
    submittedUrl: input.submittedUrl,
    normalizedUrl: input.normalizedUrl,
    domain: pageDomain,
    status: partialWarnings.length > 0 ? 'partially_completed' : 'completed',
    metadata,
    content,
    forms,
    passwordFieldCount: totalPasswordFields,
    sensitiveFieldCount: totalSensitiveFields,
    links,
    externalLinkCount,
    brandReferences,
    partialWarnings: partialWarnings.length > 0 ? partialWarnings : undefined,
  };
}
