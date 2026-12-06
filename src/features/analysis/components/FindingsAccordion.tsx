import React from 'react';
import { ThreatIndicator } from '@/engine/types';
import { AccordionItem } from '@/components/ui/Accordion';
import { Badge } from '@/components/ui/Badge';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

interface FindingsAccordionProps {
  findings: ThreatIndicator[];
}

export const FindingsAccordion: React.FC<FindingsAccordionProps> = ({ findings }) => {
  if (findings.length === 0) {
    return (
      <div className="border border-hairline rounded-lg p-6 bg-canvas text-center space-y-2">
        <CheckCircle2 className="h-8 w-8 text-emerald-600 mx-auto" />
        <h3 className="font-semibold text-sm text-ink-primary">No Suspicious Markers Identified</h3>
        <p className="text-xs text-ink-muted max-w-md mx-auto leading-relaxed">
          The submission did not match any known phishing patterns, digital arrest coercion language, lookalike domain lists, or high-hazard permissions.
        </p>
      </div>
    );
  }

  const severityBadgeMap = {
    informational: 'cobalt' as const,
    low: 'low' as const,
    moderate: 'moderate' as const,
    high: 'high' as const,
    critical: 'critical' as const,
  };

  return (
    <div className="space-y-3.5">
      {findings.map((finding) => (
        <AccordionItem
          key={finding.ruleId}
          id={finding.ruleId}
          defaultOpen={finding.severity === 'critical' || finding.severity === 'high'}
          title={
            <div className="flex items-center gap-2">
              <AlertCircle
                className={`h-4 w-4 shrink-0 ${
                  finding.severity === 'critical'
                    ? 'text-red-600'
                    : finding.severity === 'high'
                    ? 'text-orange-500'
                    : 'text-amber-500'
                }`}
              />
              <span className="leading-snug">{finding.title}</span>
            </div>
          }
          subtitle={<span className="code-chip">{finding.ruleId}</span>}
          badge={
            <Badge variant={severityBadgeMap[finding.severity]} size="sm">
              {finding.severity.toUpperCase()}
            </Badge>
          }
        >
          <div className="space-y-4">
            {/* Matched Evidence quote */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-xs font-semibold text-ink-primary uppercase tracking-wider block">
                  Matched Evidence Excerpt
                </span>
                {finding.location && (
                  <span className="code-chip text-3xs">Location: {finding.location}</span>
                )}
              </div>
              <div className="bg-canvas border border-hairline rounded-md p-3 font-mono text-xs sm:text-sm text-ink-dark overflow-x-auto select-all leading-relaxed">
                "{finding.matchedEvidence}"
              </div>
            </div>

            {/* Explanation */}
            <div className="space-y-1.5">
              <span className="text-xs font-semibold text-ink-primary uppercase tracking-wider block">
                Threat Analysis
              </span>
              <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">{finding.explanation}</p>
            </div>

            {/* Why it matters (when provided by content/URL detector) */}
            {finding.whyItMatters && (
              <div className="space-y-1">
                <span className="text-xs font-semibold text-ink-primary uppercase tracking-wider block">
                  Why It Matters
                </span>
                <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">{finding.whyItMatters}</p>
              </div>
            )}

            {/* Recommendation */}
            <div className="bg-surface-1 border border-hairline rounded-lg p-3.5 space-y-1.5 leading-relaxed">
              <span className="text-xs font-bold text-ink-dark block">
                Recommended Action:
              </span>
              <p className="text-xs sm:text-sm text-ink-primary leading-relaxed">{finding.recommendation}</p>
            </div>
          </div>
        </AccordionItem>
      ))}
    </div>
  );
};
