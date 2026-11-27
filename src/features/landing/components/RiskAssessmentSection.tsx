import React from 'react';
import {
  ShieldAlert,
  AlertTriangle,
  Check,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';

export const RiskAssessmentSection: React.FC = () => {
  return (
    <section
      id="risk-assessment"
      className="relative py-24 sm:py-32 border-t border-neutral-800/80 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Section Header */}
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-900 border border-neutral-700/70 text-neutral-300 font-mono text-xs uppercase tracking-wider">
            <span>SECTION 05 — DETERMINISTIC EVALUATION</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight uppercase">
            Know the Threat. <br />
            Make the Right Move.
          </h2>

          <p className="text-sm sm:text-base text-neutral-400 leading-relaxed">
            Cybersecurity awareness is not just about identifying suspicious activity. It is about understanding why something may be dangerous and knowing what action to take next through verifiable risk scores and actionable playbooks.
          </p>
        </div>

        {/* Live Interface Preview Mockup (Clearly labelled as Illustrative Demonstration Data) */}
        <div className="p-6 sm:p-10 rounded-3xl bg-neutral-950/90 border border-neutral-800 shadow-2xl space-y-8">
          {/* Header Bar of the Mockup */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-800">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-mono text-3xs uppercase tracking-widest text-neutral-300 font-bold px-2.5 py-0.5 rounded bg-neutral-900 border border-neutral-700">
                  SAMPLE ASSESSMENT RESULT
                </span>
                <span className="font-mono text-2xs text-neutral-400">REF: CS-DEMO-2026</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-white">
                Coercive Impersonation & Digital Arrest Extortion Attempt
              </h3>
            </div>

            {/* Illustrative Demonstration Disclaimer Stamp */}
            <div className="px-3 py-1 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 text-3xs font-mono font-bold tracking-wider uppercase shrink-0">
              ILLUSTRATIVE DEMONSTRATION DATA
            </div>
          </div>

          {/* Interactive HUD: Score Gauge + Breakdown + Evidence Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Score Radial Visualizer (Col 1-4) */}
            <div className="lg:col-span-4 flex flex-col items-center justify-center p-6 rounded-2xl bg-neutral-900/60 border border-neutral-800 text-center space-y-4">
              <div className="relative flex items-center justify-center">
                <svg width="160" height="160" className="transform -rotate-90">
                  <circle
                    cx="80"
                    cy="80"
                    r="64"
                    stroke="#262626"
                    strokeWidth="10"
                    fill="transparent"
                  />
                  <circle
                    cx="80"
                    cy="80"
                    r="64"
                    stroke="#ef4444"
                    strokeWidth="10"
                    strokeDasharray={2 * Math.PI * 64}
                    strokeDashoffset={2 * Math.PI * 64 * (1 - 0.88)}
                    strokeLinecap="round"
                    fill="transparent"
                  />
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-mono text-4xl font-black text-white">88</span>
                  <span className="font-mono text-3xs text-neutral-400 uppercase tracking-wider">
                    OUT OF 100
                  </span>
                </div>
              </div>

              <div className="space-y-1">
                <Badge variant="critical" size="md">
                  VERY HIGH RISK
                </Badge>
                <p className="text-2xs text-neutral-400">
                  Compound urgency + coercive summons match
                </p>
              </div>

              {/* 4-Tier Matrix Mini-Bar */}
              <div className="w-full pt-2 border-t border-neutral-800 space-y-1.5 text-3xs font-mono text-neutral-400">
                <div className="flex justify-between">
                  <span>LOW (0-25)</span>
                  <span>MOD (26-50)</span>
                  <span>HIGH (51-75)</span>
                  <span className="text-red-400 font-bold">V-HIGH (76-100)</span>
                </div>
                <div className="h-1.5 w-full bg-neutral-800 rounded-full overflow-hidden flex">
                  <div className="w-1/4 bg-emerald-500/40" />
                  <div className="w-1/4 bg-amber-500/40" />
                  <div className="w-1/4 bg-orange-500/60" />
                  <div className="w-1/4 bg-red-500" />
                </div>
              </div>
            </div>

            {/* Matched Indicators & Containment Checklist (Col 5-12) */}
            <div className="lg:col-span-8 space-y-5">
              <div className="space-y-2">
                <span className="text-2xs uppercase tracking-wider text-neutral-400 font-mono font-bold block">
                  Isolated Threat Indicators (3 Matched):
                </span>
                <div className="space-y-2.5">
                  <div className="p-3.5 rounded-xl bg-neutral-900 border border-red-500/20 flex items-start gap-3">
                    <ShieldAlert className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
                    <div className="space-y-0.5 text-xs">
                      <strong className="text-white">Simulated Law Enforcement Coercion:</strong>
                      <p className="text-neutral-300 leading-relaxed">
                        Sender claims illegal narcotics shipment and demands immediate non-disclosure.
                      </p>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-neutral-900 border border-orange-500/20 flex items-start gap-3">
                    <AlertTriangle className="h-4 w-4 text-orange-400 shrink-0 mt-0.5" />
                    <div className="space-y-0.5 text-xs">
                      <strong className="text-white">Video Call Isolation Demand:</strong>
                      <p className="text-neutral-300 leading-relaxed">
                        Victim coerced into maintaining continuous 24/7 video presence under threat of arrest.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Actionable Countermeasures Preview */}
              <div className="p-4 rounded-xl bg-neutral-900/90 border border-neutral-700 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs uppercase tracking-wider text-white font-mono">
                    Tailored Containment Countermeasures:
                  </span>
                  <span className="text-3xs font-mono text-neutral-400">GOLDEN-HOUR DEFENSE</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-neutral-200">
                  <div className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                    <span>Terminate video calls immediately</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                    <span>Never transfer "clearance funds"</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                    <span>Preserve uncropped chat screenshots</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                    <span>Report to National Helpline 1930</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
