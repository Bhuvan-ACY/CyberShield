import React from 'react';
import { ShieldAlert, AlertTriangle, Check, Shield } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';

export const RiskAssessmentSection: React.FC = () => {
  return (
    <section
      id="risk-assessment"
      className="py-16 sm:py-section px-4 sm:px-gutter max-w-tessel mx-auto border-t border-outline-variant space-y-12"
    >
      {/* Section Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="text-mono-lg font-mono text-primary uppercase tracking-[0.14em] block">
          SECTION 05 — DETERMINISTIC EVALUATION
        </span>
        <h2 className="font-sans font-medium text-[26px] leading-[31px] tracking-[-0.78px] sm:text-headline-lg text-text-primary">
          Know the Threat. Make the Right Move.
        </h2>
        <p className="text-body-lg text-on-surface-variant leading-relaxed">
          Clear risk scores and immediate next steps.
        </p>
      </div>

      {/* Unified Telemetry Hub Container */}
      <div className="bg-surface-container border border-outline-variant rounded-none shadow-queue-card p-6 sm:p-10 space-y-8">
        {/* Hub Top Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-outline-variant">
          <div className="flex items-start gap-4 min-w-0">
            <div className="w-12 h-12 rounded bg-surface-container-low border border-outline-variant flex items-center justify-center text-primary shrink-0">
              <Shield className="h-6 w-6" />
            </div>
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-mono text-xs sm:text-[13px] font-semibold uppercase tracking-[0.09em] text-primary px-3 py-1 rounded-xs bg-surface-container-low border border-outline-variant">
                  SAMPLE ASSESSMENT RESULT
                </span>
                <span className="font-mono text-xs sm:text-[13px] font-medium text-on-surface-variant tabular-nums">
                  REF: CS-DEMO-2026
                </span>
              </div>
              <h3 className="font-sans text-title-lg sm:text-headline-sm font-medium text-text-primary tracking-[-0.02em]">
                Coercive Impersonation &amp; Digital Arrest Extortion Attempt
              </h3>
            </div>
          </div>

          <div className="px-3.5 py-1.5 rounded-xs bg-peach text-espresso border border-espresso/30 text-xs sm:text-[13.5px] font-mono font-semibold uppercase tracking-[0.08em] self-start lg:self-center shrink-0 max-w-full">
            ILLUSTRATIVE DEMONSTRATION DATA
          </div>
        </div>

        {/* Score Gauge + Evidence Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Score Radial Visualizer */}
          <div className="lg:col-span-4 min-w-0 flex flex-col items-center justify-center p-6 rounded-none bg-surface-container-low border border-outline-variant text-center space-y-4">
            <div className="relative flex items-center justify-center">
              <svg width="184" height="184" viewBox="0 0 184 184" className="transform -rotate-90">
                <circle
                  cx="92"
                  cy="92"
                  r="74"
                  stroke="var(--color-outline-variant)"
                  strokeWidth="10"
                  fill="transparent"
                />
                <circle
                  cx="92"
                  cy="92"
                  r="74"
                  stroke="var(--color-error)"
                  strokeWidth="10"
                  strokeDasharray={2 * Math.PI * 74}
                  strokeDashoffset={2 * Math.PI * 74 * (1 - 0.88)}
                  strokeLinecap="butt"
                  fill="transparent"
                />
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center px-3">
                <span className="font-sans text-[44px] sm:text-[48px] leading-none font-medium text-text-primary tabular-nums">88</span>
                <span className="font-mono text-mono-sm text-on-surface-variant uppercase tracking-[0.1em] mt-1">
                  OUT OF 100
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <Badge variant="critical" size="md">
                VERY HIGH RISK
              </Badge>
              <p className="text-body-sm text-on-surface-variant">
                Compound urgency + coercive summons match
              </p>
            </div>

            {/* 4-Tier Matrix Mini-Bar */}
            <div className="w-full pt-3 border-t border-outline-variant space-y-1.5 text-mono-sm font-mono text-on-surface-variant tabular-nums">
              <div className="flex justify-between">
                <span>LOW</span>
                <span>MOD</span>
                <span>HIGH</span>
                <span className="text-error font-semibold">V-HIGH (76–100)</span>
              </div>
              <div className="h-1.5 w-full bg-surface-container rounded-none overflow-hidden flex border border-outline-variant">
                <div className="w-1/4 bg-mint" />
                <div className="w-1/4 bg-peach" />
                <div className="w-1/4 bg-vermilion/70" />
                <div className="w-1/4 bg-error" />
              </div>
            </div>
          </div>

          {/* Matched Indicators & Countermeasures */}
          <div className="lg:col-span-8 min-w-0 space-y-5">
            <div className="space-y-2.5">
              <span className="text-mono-md uppercase tracking-[0.14em] text-on-surface-variant font-mono block">
                Isolated Threat Indicators (2 Highlighted)
              </span>

              <div className="p-4 rounded-none bg-error-container/50 border border-error/40 flex items-start gap-3">
                <ShieldAlert className="h-4 w-4 text-error shrink-0 mt-0.5" />
                <div className="space-y-1 text-body-sm">
                  <strong className="font-sans font-medium text-text-primary block">
                    Simulated Law Enforcement Coercion
                  </strong>
                  <p className="text-on-surface-variant leading-relaxed">
                    Fake narcotics claim demanding immediate secrecy.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-none bg-peach/45 dark:bg-surface-container-high border border-outline-variant flex items-start gap-3">
                <AlertTriangle className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <div className="space-y-1 text-body-sm">
                  <strong className="font-sans font-medium text-text-primary block">
                    Video Call Isolation Demand
                  </strong>
                  <p className="text-on-surface-variant leading-relaxed">
                    Coerced continuous video call under arrest threat.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-5 rounded-none bg-surface-container-low border border-outline-variant space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono font-semibold text-mono-md uppercase tracking-[0.12em] text-text-primary">
                  Tailored Containment Countermeasures
                </span>
                <span className="font-mono text-xs sm:text-[13px] font-semibold uppercase tracking-[0.09em] px-3 py-1 rounded-xs bg-mint text-mint-ink border border-mint-ink/35">
                  GOLDEN-HOUR DEFENSE
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-body-sm text-on-surface">
                <div className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-tessel shrink-0" />
                  <span>Terminate video calls immediately</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-tessel shrink-0" />
                  <span>Never transfer &quot;clearance funds&quot;</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-tessel shrink-0" />
                  <span>Preserve uncropped chat screenshots</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-tessel shrink-0" />
                  <span>Report to National Helpline 1930</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
