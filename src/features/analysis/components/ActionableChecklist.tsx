import React, { useState } from 'react';
import { ThreatAssessmentResult } from '@/engine/types';
import { formatAssessmentPlainText } from '@/engine';
import { useCopyToClipboard } from '@/hooks/useCopyToClipboard';
import { Button } from '@/components/ui/Button';
import { Check, Copy, PhoneCall, ExternalLink, ShieldAlert } from 'lucide-react';

interface ActionableChecklistProps {
  result: ThreatAssessmentResult;
}

export const ActionableChecklist: React.FC<ActionableChecklistProps> = ({ result }) => {
  const [completedItems, setCompletedItems] = useState<Record<number, boolean>>({});
  const { isCopied, copy } = useCopyToClipboard();

  const toggleItem = (index: number) => {
    setCompletedItems((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  const completedCount = Object.values(completedItems).filter(Boolean).length;
  const totalCount = result.actionChecklist.length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const handleCopySummary = async () => {
    const text = formatAssessmentPlainText(result);
    await copy(text);
  };

  return (
    <div className="border border-outline-variant rounded-xl bg-surface-container p-6 sm:p-7 space-y-6">
      {/* Header and Progress Indicator */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-outline-variant">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h3 className="font-mono font-bold text-base sm:text-lg text-text-primary">
              Containment &amp; Mitigation Tasks
            </h3>
            <span className="code-chip text-3xs font-mono">
              {completedCount}/{totalCount} COMPLETED
            </span>
          </div>
          <p className="text-body-sm text-on-surface-variant leading-relaxed">
            Execute these high-priority defensive countermeasures in sequence to neutralize immediate account risks.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={handleCopySummary}
          className="shrink-0 gap-2"
        >
          {isCopied ? (
            <>
              <Check className="h-3.5 w-3.5 text-primary-container" />
              <span>Summary Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Copy Incident Summary</span>
            </>
          )}
        </Button>
      </div>

      {/* Progress Track Bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-label-md font-mono text-on-surface-variant">
          <span>Task Progress</span>
          <span>{progressPercent}% Complete</span>
        </div>
        <div className="w-full h-1.5 bg-surface-container-lowest rounded-full overflow-hidden border border-outline-variant">
          <div
            className="h-full bg-primary-container transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Interactive Checkbox Items */}
      <div className="space-y-3.5 sm:space-y-4">
        {result.actionChecklist.map((step, idx) => {
          const isDone = !!completedItems[idx];
          const colonIndex = step.indexOf(': ');
          const hasPrefix = colonIndex > 0;
          const prefix = hasPrefix ? step.slice(0, colonIndex) : null;
          const body = hasPrefix ? step.slice(colonIndex + 2) : step;

          return (
            <div
              key={idx}
              onClick={() => toggleItem(idx)}
              role="checkbox"
              aria-checked={isDone}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === ' ' || e.key === 'Enter') {
                  e.preventDefault();
                  toggleItem(idx);
                }
              }}
              className={`flex items-start gap-3.5 p-4 sm:p-5 rounded-lg border cursor-pointer transition-all duration-150 select-none ${
                isDone
                  ? 'bg-surface-1/40 border-hairline text-ink-faint'
                  : 'bg-canvas border-hairline hover:bg-surface-1/30 text-ink-primary shadow-flat'
              }`}
            >
              <div
                className={`h-5 w-5 rounded mt-0.5 flex items-center justify-center border transition-colors shrink-0 ${
                  isDone
                    ? 'bg-ink-dark border-ink-dark text-canvas'
                    : 'border-hairline bg-canvas hover:border-ink-muted'
                }`}
              >
                {isDone && <Check className="h-3.5 w-3.5" />}
              </div>

              <div className="text-xs sm:text-sm leading-relaxed">
                {prefix ? (
                  <>
                    <strong
                      className={`font-semibold ${
                        isDone ? 'text-ink-faint line-through' : 'text-ink-primary'
                      }`}
                    >
                      {prefix}:
                    </strong>{' '}
                    <span className={isDone ? 'line-through text-ink-faint' : 'text-ink-muted'}>
                      {body}
                    </span>
                  </>
                ) : (
                  <span className={isDone ? 'line-through text-ink-faint' : 'text-ink-primary'}>
                    {step}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Escalation Section */}
      <div className="bg-surface-1/50 rounded-lg p-5 sm:p-6 border border-hairline space-y-3.5">
        <div className="flex items-center gap-2 text-ink-dark font-semibold text-xs sm:text-sm tracking-wider uppercase">
          <ShieldAlert className="h-4.5 w-4.5 text-error shrink-0" />
          <span>Official Incident Escalation (India)</span>
        </div>
        <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
          If you have transferred funds or shared banking OTPs, contact the National Cyber Crime Helpline immediately. Police can coordinate with banks to freeze recipient escrow wallets within the golden hour.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <a href="tel:1930">
            <Button variant="danger" size="sm" className="gap-2">
              <PhoneCall className="h-3.5 w-3.5" />
              <span>Call Helpline 1930</span>
            </Button>
          </a>
          <a
            href="https://cybercrime.gov.in"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button variant="outline" size="sm" className="gap-2">
              <ExternalLink className="h-3.5 w-3.5" />
              <span>cybercrime.gov.in</span>
            </Button>
          </a>
          <a
            href="https://sancharsaathi.gov.in/sfc/"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button variant="outline" size="sm" className="gap-2">
              <ExternalLink className="h-3.5 w-3.5" />
              <span>DoT Chakshu Portal</span>
            </Button>
          </a>
        </div>
      </div>
    </div>
  );
};
