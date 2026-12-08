import React from 'react';
import { ShieldAlert, AlertTriangle, Check, Shield } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';

export const RiskAssessmentSection: React.FC = () => {
  return (
    <section
      id="risk-assessment"
      className="py-14 sm:py-20 px-4 sm:px-gutter max-w-7xl mx-auto border-t border-outline-variant/40 space-y-10 sm:space-y-12"
    >
      {/* Section Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="text-label-md font-mono text-primary uppercase tracking-wider block">
          SECTION 05 — DETERMINISTIC EVALUATION
        </span>
        <h2 className="font-mono font-bold text-headline-md sm:text-headline-lg text-text-primary">
          Know the Threat. Make the Right Move.
        </h2>
        <p className="text-body-lg text-on-surface-variant leading-relaxed">
          Clear risk scores and immediate next steps for any threat.
        </p>
      </div>

      {/* Unified Telemetry Hub Container (.stitch/DESIGNSYSTEM.md §6.8) */}
      <div className="bg-surface-container-low border border-outline-variant rounded-2xl p-6 sm:p-10 space-y-8">
        {/* Hub Top Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-outline-variant">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-surface-container border border-outline-variant flex items-center justify-center text-primary-container shadow-glow shrink-0">
              <Shield className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-label-sm uppercase tracking-wider text-primary font-bold px-2.5 py-0.5 rounded bg-surface-container border border-outline-variant">
                  SAMPLE ASSESSMENT RESULT
                </span>
                <span className="font-mono text-label-md text-on-surface-variant">
                  REF: CS-DEMO-2026
                </span>
              </div>
              <h3 className="font-mono text-headline-sm sm:text-headline-md font-semibold text-text-primary">
                Coercive Impersonation &amp; Digital Arrest Extortion Attempt
              </h3>
            </div>
          </div>

          <div className="px-3 py-1 rounded bg-surface-container border border-tertiary-container/40 text-tertiary-container text-label-sm font-mono font-bold uppercase self-start sm:self-center shrink-0">
            ILLUSTRATIVE DEMONSTRATION DATA
          </div>
        </div>

        {/* Score Gauge + Evidence Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Score Radial Visualizer */}
          <div className="lg:col-span-4 flex flex-col items-center justify-center p-6 rounded-xl bg-surface-container border border-outline-variant text-center space-y-4">
            <div className="relative flex items-center justify-center">
              <svg width="160" height="160" className="transform -rotate-90">
                <circle
                  cx="80"
                  cy="80"
                  r="64"
                  stroke="var(--color-surface-container-highest)"
                  strokeWidth="10"
                  fill="transparent"
                />
                <circle
                  cx="80"
                  cy="80"
                  r="64"
                  stroke="var(--color-error)"
                  strokeWidth="10"
                  strokeDasharray={2 * Math.PI * 64}
                  strokeDashoffset={2 * Math.PI * 64 * (1 - 0.88)}
                  strokeLinecap="round"
                  fill="transparent"
                />
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-mono text-4xl font-bold text-text-primary">88</span>
                <span className="font-mono text-label-sm text-on-surface-variant uppercase tracking-wider">
                  OUT OF 100
                </span>
              </div>
            </div>

            <div className="space-y-1.5 -mt-2">
              <Badge variant="critical" size="md">
                VERY HIGH RISK
              </Badge>
              <p className="text-body-sm text-on-surface-variant">
                Compound urgency + coercive summons match
              </p>
            </div>

            {/* 4-Tier Matrix Mini-Bar */}
            <div className="w-full pt-3 border-t border-outline-variant space-y-1.5 text-label-sm font-mono text-on-surface-variant">
              <div className="flex justify-between">
                <span>LOW</span>
                <span>MOD</span>
                <span>HIGH</span>
                <span className="text-error font-bold">V-HIGH (76–100)</span>
              </div>
              <div className="h-1.5 w-full bg-surface-container-lowest rounded-full overflow-hidden flex">
                <div className="w-1/4 bg-primary-container/50" />
                <div className="w-1/4 bg-tertiary-container/60" />
                <div className="w-1/4 bg-orange-400/70" />
                <div className="w-1/4 bg-error" />
              </div>
            </div>
          </div>

          {/* Matched Indicators & Countermeasures */}
          <div className="lg:col-span-8 space-y-5">
            <div className="space-y-2.5">
              <span className="text-label-md uppercase tracking-wider text-on-surface-variant font-mono block">
                Isolated Threat Indicators (2 Highlighted):
              </span>

              <div className="p-4 rounded-lg bg-surface-container border border-error/40 flex items-start gap-3">
                <ShieldAlert className="h-4 w-4 text-error shrink-0 mt-0.5" />
                <div className="space-y-1 text-body-sm">
                  <strong className="font-mono text-text-primary block">
                    Simulated Law Enforcement Coercion
                  </strong>
                  <p className="text-on-surface-variant leading-relaxed">
                    Sender claims illegal narcotics shipment and demands immediate non-disclosure.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-surface-container border border-tertiary-container/40 flex items-start gap-3">
                <AlertTriangle className="h-4 w-4 text-tertiary-container shrink-0 mt-0.5" />
                <div className="space-y-1 text-body-sm">
                  <strong className="font-mono text-text-primary block">
                    Video Call Isolation Demand
                  </strong>
                  <p className="text-on-surface-variant leading-relaxed">
                    Victim coerced into maintaining continuous video presence under threat of arrest.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-5 rounded-lg bg-surface-container border border-outline-variant space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono font-semibold text-label-md uppercase tracking-wider text-text-primary">
                  Tailored Containment Countermeasures
                </span>
                <span className="font-mono text-label-sm text-primary">GOLDEN-HOUR DEFENSE</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-body-sm text-on-surface">
                <div className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-primary-container shrink-0" />
                  <span>Terminate video calls immediately</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-primary-container shrink-0" />
                  <span>Never transfer "clearance funds"</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-primary-container shrink-0" />
                  <span>Preserve uncropped chat screenshots</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-primary-container shrink-0" />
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
