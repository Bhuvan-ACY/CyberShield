import React, { useState } from 'react';
import { ThreatIndicator } from '@/engine/types';
import { Badge } from '@/components/ui/Badge';
import { AlertCircle, Eye, Info } from 'lucide-react';

interface EvidenceHighlighterProps {
  originalText: string;
  findings: ThreatIndicator[];
}

interface TextSpan {
  text: string;
  isEvidence: boolean;
  finding?: ThreatIndicator;
}

export const EvidenceHighlighter: React.FC<EvidenceHighlighterProps> = ({
  originalText,
  findings,
}) => {
  const [selectedFinding, setSelectedFinding] = useState<ThreatIndicator | null>(null);

  if (!originalText || originalText.trim().length === 0) {
    return null;
  }

  // Filter findings that have matched evidence string
  const evidenceFindings = findings.filter(
    (f) => f.matchedEvidence && f.matchedEvidence.trim().length > 0 && f.severity !== 'informational'
  );

  if (evidenceFindings.length === 0) {
    return (
      <div className="border border-hairline rounded-lg p-4 bg-canvas space-y-2">
        <div className="flex items-center gap-2 text-xs font-bold text-ink-primary uppercase tracking-wider">
          <Eye className="h-4 w-4 text-ink-muted" />
          Submitted Content Inspection
        </div>
        <div className="p-3 bg-surface-1 rounded border border-hairline font-mono text-xs sm:text-sm text-ink-dark whitespace-pre-wrap break-words">
          {originalText}
        </div>
        <p className="text-xs text-ink-muted">
          No suspicious text snippets were isolated in this submission.
        </p>
      </div>
    );
  }

  // Segment originalText based on evidence occurrences safely without regex HTML injection
  // Sort findings by evidence length descending to match longest phrases first
  const sortedFindings = [...evidenceFindings].sort(
    (a, b) => b.matchedEvidence.length - a.matchedEvidence.length
  );

  // We find match intervals [start, end, finding]
  const intervals: { start: number; end: number; finding: ThreatIndicator }[] = [];
  const lowerOriginal = originalText.toLowerCase();

  for (const finding of sortedFindings) {
    const evidenceLower = finding.matchedEvidence.toLowerCase();
    let searchPos = 0;
    while (searchPos < lowerOriginal.length) {
      const idx = lowerOriginal.indexOf(evidenceLower, searchPos);
      if (idx === -1) break;

      const endIdx = idx + evidenceLower.length;
      // Check for overlap with existing intervals
      const hasOverlap = intervals.some(
        (int) => (idx >= int.start && idx < int.end) || (endIdx > int.start && endIdx <= int.end)
      );

      if (!hasOverlap) {
        intervals.push({
          start: idx,
          end: endIdx,
          finding,
        });
        break; // Match first occurrence for each finding
      }
      searchPos = idx + 1;
    }
  }

  // Sort intervals by start index
  intervals.sort((a, b) => a.start - b.start);

  // Slice text into segments
  const segments: TextSpan[] = [];
  let currentIdx = 0;

  for (const interval of intervals) {
    if (interval.start > currentIdx) {
      segments.push({
        text: originalText.substring(currentIdx, interval.start),
        isEvidence: false,
      });
    }

    segments.push({
      text: originalText.substring(interval.start, interval.end),
      isEvidence: true,
      finding: interval.finding,
    });

    currentIdx = interval.end;
  }

  if (currentIdx < originalText.length) {
    segments.push({
      text: originalText.substring(currentIdx),
      isEvidence: false,
    });
  }

  const severityHighlightClasses = {
    critical: 'bg-red-500/15 border-red-500/40 text-red-700 dark:text-red-300',
    high: 'bg-orange-500/15 border-orange-500/40 text-orange-700 dark:text-orange-300',
    moderate: 'bg-amber-500/15 border-amber-500/40 text-amber-700 dark:text-amber-300',
    low: 'bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300',
    informational: 'bg-blue-500/15 border-blue-500/40 text-blue-700 dark:text-blue-300',
  };

  const severityBadgeMap = {
    informational: 'cobalt' as const,
    low: 'low' as const,
    moderate: 'moderate' as const,
    high: 'high' as const,
    critical: 'critical' as const,
  };

  return (
    <div className="border border-outline-variant rounded-xl p-4 sm:p-5 bg-surface-container space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-mono font-bold text-text-primary uppercase tracking-wider">
          <Eye className="h-4 w-4 text-primary-container" />
          Threat Evidence Extraction ({intervals.length} Highlighted Indicators)
        </div>
        <span className="text-xs text-on-surface-variant">
          Click highlighted spans to inspect underlying threat reasoning
        </span>
      </div>

      {/* Highlighted text container */}
      <div
        className="p-3 sm:p-4 bg-surface-container-lowest rounded-lg border border-outline-variant font-mono text-xs sm:text-sm text-on-surface leading-relaxed whitespace-pre-wrap break-words select-text"
        aria-label="Submitted text with highlighted threat indicators"
      >
        {segments.map((seg, i) => {
          if (!seg.isEvidence || !seg.finding) {
            return <span key={i}>{seg.text}</span>;
          }

          const isSelected = selectedFinding?.ruleId === seg.finding.ruleId;
          const highlightClass =
            severityHighlightClasses[seg.finding.severity] || severityHighlightClasses.moderate;

          return (
            <mark
              key={i}
              onClick={() => setSelectedFinding(seg.finding!)}
              className={`cursor-pointer px-1 py-0.5 rounded border transition-all inline ${highlightClass} ${
                isSelected ? 'ring-2 ring-cobalt ring-offset-1 ring-offset-canvas font-semibold' : 'hover:opacity-85'
              }`}
              title={`${seg.finding.title} (${seg.finding.severity.toUpperCase()})`}
            >
              {seg.text}
            </mark>
          );
        })}
      </div>

      {/* Active Inspector Callout */}
      {selectedFinding ? (
        <div className="bg-surface-1/70 border border-hairline rounded-lg p-3.5 space-y-2 animate-fadeIn">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-cobalt shrink-0" />
              <span className="font-bold text-xs sm:text-sm text-ink-primary">
                {selectedFinding.title}
              </span>
            </div>
            <Badge variant={severityBadgeMap[selectedFinding.severity]} size="sm">
              {selectedFinding.severity.toUpperCase()}
            </Badge>
          </div>
          <p className="text-xs text-ink-muted leading-relaxed">
            {selectedFinding.explanation}
          </p>
          <div className="text-xs font-mono text-ink-dark bg-canvas p-2 rounded border border-hairline">
            <span className="text-ink-muted block text-2xs uppercase">Matched Excerpt:</span>
            "{selectedFinding.matchedEvidence}"
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-1.5 text-xs text-ink-muted pt-1">
          <Info className="h-3.5 w-3.5 text-ink-faint shrink-0" />
          <span>
            Highlighted phrases indicate extracted pattern triggers mapped to specific heuristic rules.
          </span>
        </div>
      )}
    </div>
  );
};
