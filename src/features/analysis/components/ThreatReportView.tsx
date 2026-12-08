import React, { useState, useMemo } from 'react';
import { ThreatAssessmentResult } from '@/engine/types';
import { formatDetailedThreatReport, redactSensitiveText } from '@/engine';
import { useCopyToClipboard } from '@/hooks/useCopyToClipboard';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import {
  Printer,
  Copy,
  Check,
  ShieldAlert,
  FileText,
  AlertCircle,
  HelpCircle,
  Download,
  Eye,
  Lock,
} from 'lucide-react';

interface ThreatReportViewProps {
  result: ThreatAssessmentResult;
}

export const ThreatReportView: React.FC<ThreatReportViewProps> = ({ result }) => {
  const { isCopied, copy } = useCopyToClipboard();
  const [isRedactionEnabled, setIsRedactionEnabled] = useState<boolean>(true);

  const rawSubmitted = result.submittedText || '';
  const redactionAudit = useMemo(() => {
    return redactSensitiveText(rawSubmitted);
  }, [rawSubmitted]);

  const activeSubmittedText = isRedactionEnabled ? redactionAudit.redactedText : rawSubmitted;

  const handleCopyMarkdown = async () => {
    const markdown = formatDetailedThreatReport(result, { redactPii: isRedactionEnabled });
    await copy(markdown);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportJson = () => {
    const reportData = {
      reportId: result.reportId,
      engineVersion: result.engineVersion,
      analyzedAt: result.analyzedAt,
      score: result.score,
      tier: result.tier,
      primaryCategory: result.primaryCategory,
      headline: result.headline,
      summary: result.summary,
      privacyMode: isRedactionEnabled ? 'redacted' : 'raw',
      findings: result.findings.map((f) => ({
        ...f,
        matchedEvidence: isRedactionEnabled ? redactSensitiveText(f.matchedEvidence).redactedText : f.matchedEvidence,
      })),
      urlAnalyses: result.urlAnalyses,
      scoreBreakdown: result.scoreBreakdown,
      recommendations: result.recommendations,
      submittedText: activeSubmittedText,
      limitations: result.limitations,
    };
    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `threat-report-${result.reportId || 'CS-LOCAL'}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const tierBadgeMap = {
    low: 'low' as const,
    moderate: 'moderate' as const,
    high: 'high' as const,
    very_high: 'critical' as const,
  };

  const immediateRecs = result.recommendations?.filter((r) => r.priority === 'immediate') || [];
  const nextStepsRecs = result.recommendations?.filter((r) => r.priority === 'next_steps') || [];
  const preventiveRecs = result.recommendations?.filter((r) => r.priority === 'preventive') || [];

  return (
    <div className="space-y-6">
      {/* Action Toolbar (Hidden during print) */}
      <div className="print:hidden flex flex-wrap items-center justify-between gap-3 p-4 bg-surface-container border border-outline-variant rounded-xl">
        <div className="flex items-center gap-2.5">
          <FileText className="h-5 w-5 text-primary-container" />
          <div>
            <h2 className="font-mono font-bold text-sm sm:text-base text-text-primary">
              Formal Threat Triage Report
            </h2>
            <p className="text-body-sm text-on-surface-variant">
              Structured incident dossier formatted for official reporting and documentation
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* PII Redaction Toggle */}
          <button
            type="button"
            onClick={() => setIsRedactionEnabled(!isRedactionEnabled)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
              isRedactionEnabled
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-400'
                : 'bg-surface-1 border-hairline text-ink-muted hover:text-ink-primary'
            }`}
            title="Toggle client-side redaction of OTPs, phone numbers, and payment IDs"
          >
            {isRedactionEnabled ? (
              <>
                <Lock className="h-3.5 w-3.5 text-emerald-600" />
                <span>PII Redacted</span>
                {redactionAudit.totalRedactions > 0 && (
                  <span className="ml-1 px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-3xs font-mono">
                    {redactionAudit.totalRedactions}
                  </span>
                )}
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" />
                <span>Raw Unredacted</span>
              </>
            )}
          </button>

          <Button variant="outline" size="sm" onClick={handleExportJson} title="Export machine-readable JSON dossier">
            <Download className="h-3.5 w-3.5" />
            Export JSON
          </Button>

          <Button variant="outline" size="sm" onClick={handleCopyMarkdown}>
            {isCopied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                Report Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy Markdown
              </>
            )}
          </Button>

          <Button variant="primary" size="sm" onClick={handlePrint}>
            <Printer className="h-3.5 w-3.5" />
            Print / Save as PDF
          </Button>
        </div>
      </div>

      {/* Formal Printable Document Canvas */}
      <div className="bg-surface-container border border-outline-variant rounded-xl p-6 sm:p-8 space-y-6 print:bg-white print:text-black print:border-none print:p-0 text-on-surface">
        {/* Document Header */}
        <div className="border-b-2 border-hairline pb-4 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-black text-xl tracking-tight text-ink-primary">
                CYBER<span className="text-cobalt">SHIELD</span>
              </span>
              <span className="text-3xs px-1.5 py-0.5 rounded bg-surface-1 font-mono text-ink-muted border border-hairline">
                INCIDENT TRIAGE REPORT
              </span>
            </div>
            <p className="text-xs text-ink-muted">
              Citizen Threat Triage & Incident Escalation Engine (I4C / 1930 Aligned)
            </p>
          </div>

          <div className="text-left sm:text-right font-mono text-xs text-ink-muted space-y-0.5">
            <div>
              <span className="text-ink-faint">Report ID:</span>{' '}
              <strong className="text-ink-primary">{result.reportId || 'CS-LOCAL-001'}</strong>
            </div>
            <div>
              <span className="text-ink-faint">Engine Version:</span> {result.engineVersion || 'v2.2-Deterministic'}
            </div>
            <div>
              <span className="text-ink-faint">Generated:</span> {result.analyzedAt} IST
            </div>
          </div>
        </div>

        {/* Section 1: Executive Verdict */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-ink-muted uppercase tracking-wider">
            1. Executive Assessment Summary
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-surface-1 p-4 rounded-lg border border-hairline flex flex-col justify-center items-center text-center">
              <span className="text-2xs uppercase text-ink-muted font-bold tracking-wider mb-1">
                Risk Score
              </span>
              <div className="text-3xl font-mono font-black text-ink-primary">
                {result.score}
                <span className="text-base text-ink-muted font-normal">/100</span>
              </div>
              <Badge variant={tierBadgeMap[result.tier]} size="sm" className="mt-2">
                {result.tier.toUpperCase().replace('_', ' ')} SEVERITY
              </Badge>
            </div>

            <div className="sm:col-span-2 bg-surface-1 p-4 rounded-lg border border-hairline flex flex-col justify-center space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-2xs uppercase text-ink-muted font-bold tracking-wider">
                  Heuristic Classification
                </span>
                <span className="text-xs font-mono text-ink-faint">
                  Category: {result.primaryCategory.toUpperCase().replace('_', ' ')}
                </span>
              </div>
              <h4 className="text-base font-bold text-ink-primary leading-tight">
                {result.headline}
              </h4>
              <p className="text-xs text-ink-muted leading-relaxed">
                {result.summary}
              </p>
            </div>
          </div>
        </div>

        {/* Section 1.5: Submitted Artifact & Evidence Stream (with PII Redaction) */}
        {rawSubmitted && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-ink-muted uppercase tracking-wider">
                Submitted Incident Artifact (Audit Stream)
              </h3>
              {isRedactionEnabled ? (
                <span className="text-3xs font-mono text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                  {redactionAudit.totalRedactions > 0
                    ? `${redactionAudit.totalRedactions} PII Elements Masked`
                    : 'Clean - No Sensitive PII Detected'}
                </span>
              ) : (
                <span className="text-3xs font-mono text-amber-600 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                  Raw Unredacted Mode
                </span>
              )}
            </div>
            <div className="p-3.5 bg-surface-1 rounded-lg border border-hairline font-mono text-xs text-ink-primary whitespace-pre-wrap break-all select-all leading-relaxed">
              {activeSubmittedText}
            </div>
          </div>
        )}

        {/* Section 2: Triggered Heuristic Findings Table */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-ink-muted uppercase tracking-wider">
              2. Detected Threat Indicators ({result.findings.length})
            </h3>
            <span className="text-xs text-ink-muted font-mono">
              Context Multiplier: {result.contextMultiplier}x
            </span>
          </div>

          {result.findings.length === 0 ? (
            <div className="p-4 bg-surface-1 rounded-lg border border-hairline text-center text-xs text-ink-muted">
              No immediate heuristic threat markers identified in this submission.
            </div>
          ) : (
            <div className="border border-hairline rounded-lg overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-surface-1 text-ink-muted border-b border-hairline font-semibold">
                  <tr>
                    <th className="p-3">Rule ID & Title</th>
                    <th className="p-3">Severity</th>
                    <th className="p-3">Matched Evidence</th>
                    <th className="p-3">Threat Rationale & Action</th>
                    <th className="p-3 text-right">Points</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline">
                  {result.findings.map((f, i) => (
                    <tr key={i} className="hover:bg-surface-1/30 transition-colors">
                      <td className="p-3 align-top">
                        <div className="font-bold text-ink-primary">{f.title}</div>
                        <span className="text-3xs font-mono text-ink-faint">{f.ruleId}</span>
                      </td>
                      <td className="p-3 align-top">
                        <span className="code-chip text-3xs uppercase font-bold">
                          {f.severity}
                        </span>
                      </td>
                      <td className="p-3 align-top font-mono text-2xs text-ink-dark max-w-xs break-words">
                        "{f.matchedEvidence}"
                      </td>
                      <td className="p-3 align-top space-y-1 max-w-sm">
                        <p className="text-ink-muted">{f.explanation}</p>
                        <p className="text-ink-dark font-medium">
                          <strong>Action:</strong> {f.recommendation}
                        </p>
                      </td>
                      <td className="p-3 align-top text-right font-mono font-bold text-ink-primary">
                        +{f.weight}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Section 3: Static Structural URL Analysis (if any) */}
        {result.urlAnalyses && result.urlAnalyses.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-ink-muted uppercase tracking-wider">
              3. Structural URL Diagnostics ({result.urlAnalyses.length} Web Addresses)
            </h3>
            <div className="space-y-3">
              {result.urlAnalyses.map((u, idx) => (
                <div key={idx} className="bg-surface-1/40 p-4 rounded-lg border border-hairline space-y-2 text-xs">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 font-mono">
                    <span className="font-bold text-ink-primary">{u.parsedHostname}</span>
                    <span className="text-2xs text-ink-faint break-all">{u.rawUrl}</span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                    <div className="p-2 bg-canvas rounded border border-hairline">
                      <span className="text-3xs uppercase text-ink-muted block">Protocol</span>
                      <strong className="font-mono">{u.protocol}</strong>
                    </div>
                    <div className="p-2 bg-canvas rounded border border-hairline">
                      <span className="text-3xs uppercase text-ink-muted block">Host Type</span>
                      <strong className="font-mono">{u.isIpAddress ? 'Raw IP Address' : 'Domain Name'}</strong>
                    </div>
                    <div className="p-2 bg-canvas rounded border border-hairline">
                      <span className="text-3xs uppercase text-ink-muted block">Shortener</span>
                      <strong className="font-mono">{u.isShortener ? 'Yes (Masked)' : 'No'}</strong>
                    </div>
                    <div className="p-2 bg-canvas rounded border border-hairline">
                      <span className="text-3xs uppercase text-ink-muted block">Lookalike</span>
                      <strong className="font-mono">{u.lookalikeDetected ? 'Detected' : 'Clean'}</strong>
                    </div>
                  </div>

                  {u.lookalikeDetected && (
                    <div className="p-2 bg-red-500/10 text-red-700 dark:text-red-300 rounded border border-red-500/20 text-xs">
                      <strong>Lookalike Spoofing:</strong> {u.lookalikeDetected.explanation}
                    </div>
                  )}

                  {u.brandInPath && (
                    <div className="p-2 bg-amber-500/10 text-amber-700 dark:text-amber-300 rounded border border-amber-500/20 text-xs">
                      <strong>Path Misdirection:</strong> Path contains brand token "{u.brandInPath.brand.toUpperCase()}", hosted by "{u.parsedHostname}".
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Optional Website Content Inspection Snapshot Summary */}
        {result.websiteAnalysis && result.websiteAnalysis.status !== 'not_requested' && (
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-ink-muted uppercase tracking-wider">
              Website Content Inspection Snapshot ({result.websiteAnalysis.status.toUpperCase()})
            </h3>
            <div className="bg-surface-1/40 p-4 rounded-lg border border-hairline space-y-2 text-xs">
              {result.websiteAnalysis.extraction?.metadata ? (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div className="p-2 bg-canvas rounded border border-hairline">
                      <span className="text-3xs uppercase text-ink-muted block">Page Title</span>
                      <strong>{result.websiteAnalysis.extraction.metadata.title || '(None)'}</strong>
                    </div>
                    <div className="p-2 bg-canvas rounded border border-hairline">
                      <span className="text-3xs uppercase text-ink-muted block">HTTP Status / Type</span>
                      <strong className="font-mono">
                        {result.websiteAnalysis.extraction.metadata.httpStatus} · {result.websiteAnalysis.extraction.metadata.contentType}
                      </strong>
                    </div>
                    <div className="p-2 bg-canvas rounded border border-hairline">
                      <span className="text-3xs uppercase text-ink-muted block">Forms / Password Inputs</span>
                      <strong className="font-mono">
                        {result.websiteAnalysis.extraction.forms.length} forms / {result.websiteAnalysis.extraction.passwordFieldCount} pwd
                      </strong>
                    </div>
                  </div>
                  <div className="text-2xs font-mono text-ink-muted break-all">
                    Final URL: {result.websiteAnalysis.extraction.metadata.finalUrl}
                  </div>
                </>
              ) : (
                <p className="text-ink-muted">
                  {result.websiteAnalysis.errorMessage || 'Website content could not be retrieved.'}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Section 4: Mathematical Scoring Breakdown */}
        {result.scoreBreakdown && (
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-ink-muted uppercase tracking-wider">
              4. Deterministic Scoring Attribution
            </h3>
            <div className="p-4 bg-surface-1 rounded-lg border border-hairline space-y-2 text-xs">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-center">
                <div>
                  <span className="text-3xs text-ink-muted block uppercase">Base Points</span>
                  <span className="text-base font-bold text-ink-primary">
                    {result.scoreBreakdown.baseScore}
                  </span>
                </div>
                <div>
                  <span className="text-3xs text-ink-muted block uppercase">Deduplication</span>
                  <span className="text-base font-bold text-emerald-600">
                    -{result.scoreBreakdown.deduplicationSavings}
                  </span>
                </div>
                <div>
                  <span className="text-3xs text-ink-muted block uppercase">Context Multiplier</span>
                  <span className="text-base font-bold text-cobalt">
                    {result.scoreBreakdown.contextMultiplier}x
                  </span>
                </div>
                <div>
                  <span className="text-3xs text-ink-muted block uppercase">Final Bounded Score</span>
                  <span className="text-base font-bold text-ink-primary">
                    {result.scoreBreakdown.finalScore}/100
                  </span>
                </div>
              </div>

              {result.scoreBreakdown.contextAdjustments.length > 0 && (
                <div className="pt-2 border-t border-hairline space-y-1">
                  <span className="text-3xs text-ink-muted uppercase font-bold block">
                    Contextual Multiplier Rationale:
                  </span>
                  <ul className="list-disc pl-4 space-y-0.5 text-xs text-ink-muted">
                    {result.scoreBreakdown.contextAdjustments.map((adj, i) => (
                      <li key={i}>{adj}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Section 5: Prioritized Actionable Recommendations */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-ink-muted uppercase tracking-wider">
            5. Prioritized Safety Recommendations
          </h3>

          <div className="space-y-3">
            {immediateRecs.length > 0 && (
              <div className="border border-red-500/30 bg-red-500/5 rounded-lg p-4 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-red-700 dark:text-red-300 uppercase tracking-wider">
                  <AlertCircle className="h-4 w-4" />
                  Immediate Critical Containment (Execute Now)
                </div>
                <ul className="space-y-1.5 text-xs">
                  {immediateRecs.map((r) => (
                    <li key={r.id} className="text-ink-dark">
                      <strong>{r.title}:</strong> {r.actionInstructions}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {nextStepsRecs.length > 0 && (
              <div className="border border-amber-500/30 bg-amber-500/5 rounded-lg p-4 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-700 dark:text-amber-300 uppercase tracking-wider">
                  <ShieldAlert className="h-4 w-4" />
                  Reporting & Evidence Escalation
                </div>
                <ul className="space-y-1.5 text-xs">
                  {nextStepsRecs.map((r) => (
                    <li key={r.id} className="text-ink-dark">
                      <strong>{r.title}:</strong> {r.actionInstructions}
                      {r.officialResource && (
                        <span className="block text-3xs font-mono text-ink-muted mt-0.5">
                          Official Contact: {r.officialResource.name} ({r.officialResource.phone || r.officialResource.url})
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {preventiveRecs.length > 0 && (
              <div className="border border-hairline bg-surface-1 rounded-lg p-4 space-y-2">
                <div className="text-xs font-bold text-ink-primary uppercase tracking-wider">
                  Preventive Security Hardening
                </div>
                <ul className="space-y-1.5 text-xs">
                  {preventiveRecs.map((r) => (
                    <li key={r.id} className="text-ink-muted">
                      <strong className="text-ink-primary">{r.title}:</strong> {r.actionInstructions}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Section 6: Official Indian Escalation Contacts */}
        <div className="border-t border-hairline pt-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-ink-primary uppercase tracking-wider">
            <ShieldAlert className="h-4 w-4 text-error" />
            6. Official Indian Incident Reporting & Escalation
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="bg-surface-1 p-3 rounded-lg border border-hairline space-y-1">
              <span className="text-3xs uppercase font-bold text-ink-muted block">Helpline 1930</span>
              <strong className="text-ink-primary block">National Cyber Crime Helpline</strong>
              <p className="text-3xs text-ink-muted">Toll-free 24x7 for urgent financial cyber fraud</p>
            </div>
            <div className="bg-surface-1 p-3 rounded-lg border border-hairline space-y-1">
              <span className="text-3xs uppercase font-bold text-ink-muted block">cybercrime.gov.in</span>
              <strong className="text-ink-primary block">National Cyber Crime Portal</strong>
              <p className="text-3xs text-ink-muted">Formal cyber complaint & FIR submission</p>
            </div>
            <div className="bg-surface-1 p-3 rounded-lg border border-hairline space-y-1">
              <span className="text-3xs uppercase font-bold text-ink-muted block">sancharsaathi.gov.in</span>
              <strong className="text-ink-primary block">DoT Chakshu Facility</strong>
              <p className="text-3xs text-ink-muted">Reporting scam calls, SMS, and WhatsApp syndicates</p>
            </div>
          </div>
        </div>

        {/* Section 7: Mandatory Limitations Disclosure */}
        <div className="border-t border-hairline pt-4 space-y-2 text-3xs text-ink-muted leading-relaxed">
          <div className="flex items-center gap-1 font-bold text-ink-primary uppercase tracking-wider text-2xs">
            <HelpCircle className="h-3 w-3" />
            7. Analysis Scope & Legal Disclosure
          </div>
          <ul className="list-disc pl-4 space-y-1">
            {result.limitations.map((lim, i) => (
              <li key={i}>{lim}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
