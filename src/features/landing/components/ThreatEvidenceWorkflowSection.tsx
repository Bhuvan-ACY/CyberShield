import React, { useState, useEffect } from 'react';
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

const STEP_DURATION_MS = 3200;

const workflowSteps: WorkflowStep[] = [
  {
    step: '01',
    name: 'INPUT',
    action: 'Payload Ingestion',
    description: 'User submits suspicious SMS text, standalone URL, QR code image, or APK metadata.',
    technicalDetail: 'Captured strictly in React state memory; zero automatic database persistence.',
    icon: FileText,
  },
  {
    step: '02',
    name: 'VALIDATION',
    action: 'Sanitization & Normalization',
    description: 'Deobfuscates Cyrillic homoglyphs, decodes URL encodings, and parses QR matrices.',
    technicalDetail: 'Punycode translator & RFC 3986 URL structure normalization.',
    icon: CheckCircle,
  },
  {
    step: '03',
    name: 'ANALYSIS',
    action: 'Heuristic Module Execution',
    description: 'Applies deterministic rules across phishing, coercion language, domain spoofing, and permissions.',
    technicalDetail: 'Zero black-box hallucination; fully auditable TypeScript rules.',
    icon: Cpu,
  },
  {
    step: '04',
    name: 'EVIDENCE',
    action: 'Forensic Indicator Isolation',
    description: 'Extracts exact substrings, ports, or HTML credential forms that triggered alert boundaries.',
    technicalDetail: 'Provides verbatim evidence excerpts mapped to source locations.',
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
    technicalDetail: 'Printable threat dossier with PII redaction toggle & JSON export.',
    icon: FileCheck2,
  },
];

export const ThreatEvidenceWorkflowSection: React.FC = () => {
  const [activeStep, setActiveStep] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || isPaused) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveStep((prev) => (prev + 1) % workflowSteps.length);
    }, STEP_DURATION_MS);

    return () => window.clearInterval(timer);
  }, [isPaused, activeStep]);

  const leftSteps = workflowSteps.slice(0, 3);
  const rightSteps = workflowSteps.slice(3, 6);

  const renderStepButton = (ws: WorkflowStep, idx: number) => {
    const Icon = ws.icon;
    const isSelected = activeStep === idx;

    return (
      <button
        type="button"
        key={ws.step}
        onClick={() => setActiveStep(idx)}
        className={`group w-full text-left p-5 rounded-lg border transition-all duration-300 flex flex-col justify-between space-y-3 ${
          isSelected
            ? 'bg-surface-container border-primary-container shadow-glow'
            : 'bg-surface-elevated border-outline-variant hover:border-primary-container opacity-85 hover:opacity-100'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 text-primary font-mono text-headline-sm font-semibold">
            <span
              className={`w-8 h-8 rounded flex items-center justify-center border transition-colors duration-300 ${
                isSelected
                  ? 'bg-primary-container text-on-primary-container border-primary-container'
                  : 'bg-surface-container-low text-primary-container border-outline-variant group-hover:bg-primary-container group-hover:text-on-primary-container'
              }`}
            >
              <Icon className="h-4 w-4" />
            </span>
            <span className="text-base text-text-primary">{ws.action}</span>
          </div>
          <span
            className={`font-mono text-label-md transition-colors duration-300 ${
              isSelected ? 'text-primary-container font-bold' : 'text-on-surface-variant'
            }`}
          >
            {ws.step}
          </span>
        </div>

        <p className="text-body-sm text-on-surface-variant leading-relaxed">{ws.description}</p>
      </button>
    );
  };

  return (
    <section
      id="evidence-pipeline"
      className="py-14 sm:py-20 px-4 sm:px-gutter max-w-7xl mx-auto border-t border-outline-variant/40 space-y-10 sm:space-y-14"
    >
      {/* Centered Header matching Stitch "How it works" (.stitch/DESIGN.md §16) */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="text-label-md font-mono text-primary uppercase tracking-wider block">
          SECTION 04 — EXPLAINABILITY PIPELINE
        </span>
        <h2 className="font-mono font-bold text-headline-md sm:text-headline-lg text-text-primary">
          Every Threat Has Evidence.
        </h2>
        <p className="text-body-lg text-on-surface-variant leading-relaxed">
          See the exact indicators behind every risk rating in 6 simple steps.
        </p>
      </div>

      {/* 12-Column 4-4-4 Layout (.stitch/DESIGNSYSTEM.md §4 & §6.7) */}
      <div
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {/* Left Stages (01-03) */}
        <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-4">
          {leftSteps.map((ws, i) => renderStepButton(ws, i))}
        </div>

        {/* Center Active Stage Diagram & Contract Frame */}
        <div className="lg:col-span-4 order-first lg:order-none">
          <div className="bg-surface-container border border-outline-variant rounded-xl p-6 space-y-5 overflow-hidden">
            <div className="flex items-center justify-between pb-3 border-b border-outline-variant">
              <span className="font-mono text-label-md text-primary uppercase">
                Stage {workflowSteps[activeStep].step} // {workflowSteps[activeStep].name}
              </span>
              <span className="px-2.5 py-0.5 rounded bg-surface-container-low border border-outline-variant font-mono text-label-sm text-on-surface-variant">
                {isPaused ? 'PAUSED' : 'AUTO-CYCLE'}
              </span>
            </div>

            {/* Stage Selector Strip inside Center Graphic */}
            <div className="space-y-2">
              <div className="grid grid-cols-6 gap-1.5">
                {workflowSteps.map((ws, idx) => (
                  <button
                    key={ws.step}
                    type="button"
                    onClick={() => setActiveStep(idx)}
                    aria-label={`Inspect Stage ${ws.step}: ${ws.action}`}
                    className={`py-1.5 rounded font-mono text-label-sm font-bold border transition-all duration-300 ${
                      activeStep === idx
                        ? 'bg-primary-container text-on-primary-container border-primary-container'
                        : 'bg-surface-container-lowest text-on-surface-variant border-outline-variant hover:border-primary-container'
                    }`}
                  >
                    {ws.step}
                  </button>
                ))}
              </div>

              {/* Continuous Step Progress Bar */}
              <div className="h-1 w-full bg-surface-container-lowest rounded-full overflow-hidden border border-outline-variant/60">
                <div
                  key={`progress-${activeStep}-${isPaused ? 'paused' : 'running'}`}
                  className={`h-full bg-primary-container rounded-full ${
                    isPaused ? 'w-full opacity-50' : 'animate-step-progress'
                  }`}
                />
              </div>
            </div>

            {/* Animated Stage Content */}
            <div key={activeStep} className="space-y-4 animate-stage-in">
              <div className="space-y-2">
                <h3 className="font-mono text-headline-sm font-semibold text-text-primary">
                  {workflowSteps[activeStep].action}
                </h3>
                <p className="text-body-md text-on-surface-variant leading-relaxed">
                  {workflowSteps[activeStep].description}
                </p>
              </div>

              <div className="space-y-2">
                <span className="font-mono text-label-sm uppercase text-primary block">
                  Technical Execution Guarantee
                </span>
                <div className="p-3.5 rounded bg-surface-container-lowest border border-outline-variant font-mono text-xs text-on-surface leading-relaxed">
                  {workflowSteps[activeStep].technicalDetail}
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-outline-variant/60 text-body-sm text-on-surface-variant leading-relaxed">
              Every verdict is backed by matched patterns and clear rule rationale.
            </div>
          </div>
        </div>

        {/* Right Stages (04-06) */}
        <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-4">
          {rightSteps.map((ws, i) => renderStepButton(ws, i + 3))}
        </div>
      </div>
    </section>
  );
};
