import { ThreatAssessmentResult } from '../types';
import { redactSensitiveText } from './redactor';

export const MANDATORY_LIMITATIONS_DISCLOSURE: string[] = [
  'Rule-Based Heuristic Evaluation: Analysis is performed locally in browser RAM using deterministic pattern-matching, lookalike heuristics, and structural checks. It does not execute live network crawling, DNS resolution, or binary decompilation.',
  'No Safety Guarantee: The absence of detected red flags does not guarantee absolute safety. Novel attack vectors, private spoofing infrastructures, or zero-day phishing pages may not be identified.',
  'Zero Data Retention: Your submission is analyzed in-memory and is never stored on servers, transmitted to external APIs, or written to disk.',
  'Informational Purpose: CyberShield is an educational citizen triage engine. It does not constitute formal legal counsel or an automated police FIR filing.',
];

/**
 * Generates clean, formatted plain text summary of an assessment for copying or incident reporting.
 */
export function formatAssessmentPlainText(
  result: ThreatAssessmentResult,
  options?: { redactPii?: boolean }
): string {
  const sanitize = (val: string) =>
    options?.redactPii !== false ? redactSensitiveText(val).redactedText : val;

  const lines: string[] = [
    '=== CYBERSHIELD THREAT TRIAGE SUMMARY ===',
    `Report ID: ${result.reportId || 'N/A'}`,
    `Engine Version: ${result.engineVersion || 'v2.2-Deterministic'}`,
    `Date & Time: ${result.analyzedAt}`,
    `Calculated Risk Score: ${result.score}/100 [${result.tier.toUpperCase().replace('_', ' ')}]`,
    `Assessment: ${result.headline}`,
    '',
    '--- DETECTED INDICATORS ---',
  ];

  if (result.findings.length === 0) {
    lines.push('No suspicious indicators triggered.');
  } else {
    result.findings.forEach((finding, index) => {
      lines.push(`${index + 1}. [${finding.severity.toUpperCase()}] ${finding.title}`);
      lines.push(`   Matched Evidence: "${sanitize(finding.matchedEvidence)}"`);
      lines.push(`   Why this is risky: ${finding.explanation}`);
      lines.push(`   Action: ${finding.recommendation}`);
      lines.push('');
    });
  }

  if (result.extractedUrls.length > 0) {
    lines.push('--- EXTRACTED EMBEDDED URLS ---');
    result.extractedUrls.forEach((url, i) => lines.push(`${i + 1}. ${url}`));
    lines.push('');
  }

  if (result.websiteAnalysis && result.websiteAnalysis.status !== 'not_requested') {
    lines.push('--- WEBSITE CONTENT INSPECTION SNAPSHOT ---');
    lines.push(`Inspection Status: ${result.websiteAnalysis.status.toUpperCase()}`);
    if (result.websiteAnalysis.extraction?.metadata) {
      const m = result.websiteAnalysis.extraction.metadata;
      lines.push(`Page Title: ${sanitize(m.title || '(none)')}`);
      lines.push(`Final URL: ${m.finalUrl}`);
      lines.push(`HTTP Status: ${m.httpStatus} (${m.contentType})`);
      lines.push(
        `Forms Detected: ${result.websiteAnalysis.extraction.forms.length} (Password Inputs: ${result.websiteAnalysis.extraction.passwordFieldCount})`
      );
      lines.push(`External Links: ${result.websiteAnalysis.extraction.externalLinkCount}`);
    } else if (result.websiteAnalysis.errorMessage) {
      lines.push(`Retrieval Note: ${result.websiteAnalysis.errorMessage}`);
    }
    lines.push('');
  }

  lines.push('--- RECOMMENDED ACTIONS ---');
  result.actionChecklist.forEach((action, i) => lines.push(`${i + 1}. ${action}`));
  lines.push('');
  lines.push('Emergency Reporting: National Cyber Crime Helpline: 1930 | cybercrime.gov.in');
  lines.push('=========================================');

  return lines.join('\n');
}

/**
 * Generates a full markdown formal threat report for incident escalation or download
 */
export function formatDetailedThreatReport(
  result: ThreatAssessmentResult,
  options?: { redactPii?: boolean }
): string {
  const sanitize = (val: string) =>
    options?.redactPii !== false ? redactSensitiveText(val).redactedText : val;

  const lines: string[] = [
    `# CYBERSHIELD — THREAT TRIAGE & INCIDENT REPORT`,
    `**Report ID:** ${result.reportId || 'CS-LOCAL-001'} | **Engine:** ${result.engineVersion || 'v2.2-Deterministic'} | **Date:** ${result.analyzedAt}`,
    options?.redactPii !== false ? `*Privacy Mode: Active (Sensitive PII Redacted)*` : '*Privacy Mode: Raw Evidence*',
    '',
    `## 1. Executive Summary`,
    `- **Overall Risk Score:** ${result.score}/100 (${result.tier.toUpperCase().replace('_', ' ')})`,
    `- **Primary Threat Category:** ${result.primaryCategory.toUpperCase().replace('_', ' ')}`,
    `- **Verdict:** ${result.headline}`,
    `- **Context Multiplier Applied:** ${result.contextMultiplier}x`,
    `- **Summary:** ${result.summary}`,
    '',
    `## 2. Triggered Threat Indicators (${result.findings.length})`,
  ];

  if (result.findings.length === 0) {
    lines.push('*No immediate threat indicators were detected by the static rule engine.*');
  } else {
    lines.push('| Rule ID | Severity | Indicator Title | Matched Evidence | Points |');
    lines.push('|---|---|---|---|---|');
    result.findings.forEach((f) => {
      lines.push(
        `| \`${f.ruleId}\` | **${f.severity.toUpperCase()}** | ${f.title} | "${sanitize(f.matchedEvidence).replace(/\|/g, '\\|')}" | ${f.weight} |`
      );
    });
    lines.push('');
    lines.push('### Detailed Finding Explanations');
    result.findings.forEach((f, idx) => {
      lines.push(`#### ${idx + 1}. ${f.title} (\`${f.ruleId}\`)`);
      lines.push(`- **Severity:** ${f.severity.toUpperCase()}`);
      lines.push(`- **Evidence:** \`${sanitize(f.matchedEvidence)}\``);
      lines.push(`- **Threat Rationale:** ${f.explanation}`);
      lines.push(`- **Actionable Advice:** ${f.recommendation}`);
      lines.push('');
    });
  }

  if (result.urlAnalyses && result.urlAnalyses.length > 0) {
    lines.push(`## 3. Structural URL Analysis (${result.urlAnalyses.length})`);
    result.urlAnalyses.forEach((u, i) => {
      lines.push(`### Link ${i + 1}: \`${u.parsedHostname}\``);
      lines.push(`- **Raw Input:** \`${u.rawUrl}\``);
      lines.push(`- **Hostname:** \`${u.parsedHostname}\``);
      lines.push(`- **Protocol:** \`${u.protocol}\``);
      if (u.port) lines.push(`- **Non-Standard Port:** \`${u.port}\``);
      lines.push(`- **Path:** \`${u.path}\``);
      if (u.isIpAddress) lines.push(`- **IP Host Alert:** Raw IP address host detected`);
      if (u.isShortener) lines.push(`- **Shortener Alert:** Known URL shortening service masking destination`);
      if (u.hasAuthSyntax) lines.push(`- **Auth Syntax Alert:** Embedded "@" credential misdirection detected`);
      if (u.suspiciousTld) lines.push(`- **Suspicious TLD:** .${u.suspiciousTld}`);
      if (u.lookalikeDetected) {
        lines.push(
          `- **Lookalike Impersonation:** Resembles official brand \`${u.lookalikeDetected.official}\` (${u.lookalikeDetected.explanation})`
        );
      }
      if (u.brandInPath) {
        lines.push(
          `- **Brand in Path Misdirection:** Path contains \`${u.brandInPath.brand.toUpperCase()}\` but domain owner is \`${u.parsedHostname}\``
        );
      }
      lines.push('');
    });
  }

  if (result.scoreBreakdown) {
    lines.push(`## 4. Mathematical Risk Scoring Breakdown`);
    lines.push(`- **Base Heuristic Points:** ${result.scoreBreakdown.baseScore}`);
    lines.push(`- **Deduplication Adjustments:** -${result.scoreBreakdown.deduplicationSavings} points`);
    lines.push(`- **Context Multiplier:** ${result.scoreBreakdown.contextMultiplier}x`);
    if (result.scoreBreakdown.contextAdjustments.length > 0) {
      lines.push(`- **Context Factors:**`);
      result.scoreBreakdown.contextAdjustments.forEach((adj) => lines.push(`  - ${adj}`));
    }
    lines.push(`- **Final Calculated Score:** **${result.scoreBreakdown.finalScore}/100**`);
    lines.push('');
  }

  lines.push(`## 5. Prioritized Safety Recommendations`);
  if (result.recommendations && result.recommendations.length > 0) {
    const immediate = result.recommendations.filter((r) => r.priority === 'immediate');
    const nextSteps = result.recommendations.filter((r) => r.priority === 'next_steps');
    const preventive = result.recommendations.filter((r) => r.priority === 'preventive');

    if (immediate.length > 0) {
      lines.push('### Urgent Immediate Actions (Within 1 Hour)');
      immediate.forEach((r) => {
        lines.push(`- **${r.title}:** ${r.actionInstructions}`);
      });
      lines.push('');
    }

    if (nextSteps.length > 0) {
      lines.push('### Escalation & Evidence Steps');
      nextSteps.forEach((r) => {
        lines.push(`- **${r.title}:** ${r.actionInstructions}`);
        if (r.officialResource) {
          lines.push(
            `  *Contact:* ${r.officialResource.name} (${r.officialResource.phone || r.officialResource.url})`
          );
        }
      });
      lines.push('');
    }

    if (preventive.length > 0) {
      lines.push('### Preventive Hardening');
      preventive.forEach((r) => {
        lines.push(`- **${r.title}:** ${r.actionInstructions}`);
      });
      lines.push('');
    }
  } else {
    result.actionChecklist.forEach((step) => lines.push(`- ${step}`));
    lines.push('');
  }

  lines.push(`## 6. Official Indian Incident Reporting Contacts`);
  lines.push(`- **National Cyber Crime Helpline:** 1930 (Toll Free, 24x7)`);
  lines.push(`- **National Portal:** [https://cybercrime.gov.in](https://cybercrime.gov.in)`);
  lines.push(`- **DoT Chakshu Portal (Spam/Scam Numbers):** [https://sancharsaathi.gov.in/sfc/](https://sancharsaathi.gov.in/sfc/)`);
  lines.push(`- **Reserve Bank of India (Sachet Portal):** [https://sachet.rbi.org.in](https://sachet.rbi.org.in)`);
  lines.push('');

  lines.push(`## 7. Engine Limitations & Legal Disclosure`);
  MANDATORY_LIMITATIONS_DISCLOSURE.forEach((lim) => lines.push(`- ${lim}`));
  lines.push('');

  return lines.join('\n');
}
