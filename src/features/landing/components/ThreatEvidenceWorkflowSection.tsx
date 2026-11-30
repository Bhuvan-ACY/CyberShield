import React, { useState } from 'react';
import {
  FileText,
  CheckCircle,
  Cpu,
  Search,
  Calculator,
  FileCheck2,
} from 'lucide-react';

interface WorkflowStep {
  step: string;
  name: string;
  action: string;
  description: string;
  technicalDetail: string;
  icon: React.ElementType;
}

const workflowSteps: WorkflowStep[] = [
  {
    step: '01',
    name: 'INPUT',
    action: 'Payload Ingestion',
    description: 'User submits suspicious SMS text, extracted URL, QR code image, or APK metadata.',
    technicalDetail: 'Captured purely in React state memory; no network transmission.',
    icon: FileText,
  },
  {
    step: '02',
    name: 'VALIDATION',
    action: 'Sanitization & Normalization',
    description: 'Deobfuscates Cyrillic homoglyphs, decodes URL encodings, and parses QR matrices.',
    technicalDetail: 'Punycode translator & RFC 3986 compliant parser.',
    icon: CheckCircle,
  },
  {
    step: '03',
    name: 'ANALYSIS',
    action: 'Heuristic Module Execution',
    description: 'Applies deterministic rules across phishing, coercion language, domain spoofing, and permissions.',
    technicalDetail: 'Zero black-box hallucination; fully auditable TypeScript engine.',
    icon: Cpu,
  },
  {
    step: '04',
    name: 'EVIDENCE',
    action: 'Forensic Indicator Isolation',
    description: 'Extracts the exact substrings, ports, or coercion tactics that triggered alert boundaries.',
    technicalDetail: 'Provides verbatim evidence excerpts for user verification.',
    icon: Search,
  },
  {
    step: '05',
    name: 'RISK SCORE',
    action: 'Mathematical Calculation',
    description: 'Computes normalized 0–100 risk score with deduplication discounts and context multipliers.',
    technicalDetail: 'Assigns verifiable tier: Low, Moderate, High, or Very High.',
    icon: Calculator,
  },
  {
    step: '06',
    name: 'REPORT',
    action: 'Guidance & Escalation',
    description: 'Delivers plain-language triage breakdown, containment checklist, and official 1930 hotlines.',
    technicalDetail: 'Printable executive threat brief & actionable incident playbook.',
    icon: FileCheck2,
  },
];

export const ThreatEvidenceWorkflowSection: React.FC = () => {
  const [activeStep, setActiveStep] = useState<number>(0);

  return (
    <section
      id="evidence-pipeline"
      className="relative py-24 sm:py-32 border-t border-neutral-800/80 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Section Header */}
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-900 border border-neutral-700/70 text-neutral-300 font-mono text-xs uppercase tracking-wider">
            <span>SECTION 04 — EXPLAINABILITY PIPELINE</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight uppercase">
            Every Threat Has Evidence.
          </h2>

          <p className="text-sm sm:text-base text-neutral-400 leading-relaxed">
            CyberShield is designed to make threat assessments understandable. Instead of presenting only a risk label, it explains the exact indicators that contributed to the assessment through a 6-stage transparent forensic pipeline.
          </p>
        </div>

        {/* 6-Stage Horizontal Interactive Sequence (Desktop) / Vertical (Mobile) */}
        <div className="relative">
          {/* Subtle connecting horizontal track line on desktop */}
          <div className="hidden lg:block absolute top-7 left-12 right-12 h-0.5 bg-gradient-to-r from-neutral-800 via-neutral-600 to-neutral-800 -z-0" />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 sm:gap-6 relative z-10">
            {workflowSteps.map((ws, idx) => {
              const Icon = ws.icon;
              const isSelected = activeStep === idx;

              return (
                <button
                  type="button"
                  key={ws.step}
                  onClick={() => setActiveStep(idx)}
                  className={`group text-left p-5 rounded-2xl border transition-all duration-300 flex flex-col justify-between space-y-4 ${
                    isSelected
                      ? 'bg-neutral-900 border-neutral-500 shadow-xl -translate-y-1'
                      : 'bg-neutral-950/60 border-neutral-800 hover:border-neutral-600 hover:bg-neutral-900/70 hover:-translate-y-1 hover:shadow-lg'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div
                        className={`h-11 w-11 rounded-xl flex items-center justify-center border transition-all duration-300 ${
                          isSelected
                            ? 'bg-neutral-800 border-neutral-600 text-white shadow-sm'
                            : 'bg-neutral-900 border-neutral-800 text-neutral-400 group-hover:border-neutral-700 group-hover:text-white group-hover:bg-neutral-800'
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="font-mono text-xs font-bold text-neutral-400 group-hover:text-neutral-300 transition-colors">
                        {ws.step}
                      </span>
                    </div>

                    <div>
                      <span className="text-2xs font-mono font-bold uppercase tracking-wider text-neutral-400 group-hover:text-neutral-300 block mb-0.5 transition-colors">
                        {ws.name}
                      </span>
                      <h3 className="text-sm font-bold text-white leading-snug">
                        {ws.action}
                      </h3>
                    </div>
                  </div>

                  <p className="text-xs text-neutral-400 leading-relaxed line-clamp-3">
                    {ws.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Stage Deep-Dive Showcase Box */}
        <div className="p-6 sm:p-8 rounded-2xl bg-neutral-950/95 border border-neutral-800 shadow-2xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-800">
            <div className="flex items-center gap-3">
              <span className="font-mono text-2xl font-black text-white">
                {workflowSteps[activeStep].step}
              </span>
              <div>
                <h4 className="font-bold text-base sm:text-lg text-white">
                  Stage {activeStep + 1}: {workflowSteps[activeStep].action} ({workflowSteps[activeStep].name})
                </h4>
                <p className="text-xs text-neutral-400">
                  {workflowSteps[activeStep].description}
                </p>
              </div>
            </div>

            <span className="px-3 py-1 rounded-full bg-neutral-900 border border-neutral-700 text-neutral-300 text-xs font-mono self-start sm:self-auto">
              DETERMINISTIC STAGE CONTRACT
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div className="space-y-3">
              <span className="text-2xs uppercase tracking-wider text-neutral-400 font-mono font-bold block">
                Technical Execution Guarantee:
              </span>
              <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800 font-mono text-xs text-neutral-300 leading-relaxed">
                {workflowSteps[activeStep].technicalDetail}
              </div>
            </div>

            <div className="space-y-3">
              <span className="text-2xs uppercase tracking-wider text-neutral-400 font-mono font-bold block">
                Forensic Architecture Principle:
              </span>
              <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
                Never report a conclusion without surfacing the underlying signal. If an SMS contains bank impersonation, the user is shown the exact sender header mismatch and urgency phrase rather than an arbitrary binary verdict.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
