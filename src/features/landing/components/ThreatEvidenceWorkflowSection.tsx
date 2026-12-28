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
    description: 'Submit SMS text, a URL, a QR image, or APK metadata.',
    technicalDetail: 'Held in React memory only; zero automatic persistence.',
    icon: FileText,
  },
  {
    step: '02',
    name: 'VALIDATION',
    action: 'Sanitization & Normalization',
    description: 'Normalize encodings, homoglyphs, and QR payloads.',
    technicalDetail: 'Punycode & RFC 3986 URL structure normalization.',
    icon: CheckCircle,
  },
  {
    step: '03',
    name: 'ANALYSIS',
    action: 'Heuristic Module Execution',
    description: 'Run deterministic rules across phishing and spoofing.',
    technicalDetail: 'Fully auditable TypeScript rules; zero black-box AI.',
    icon: Cpu,
  },
  {
    step: '04',
    name: 'EVIDENCE',
    action: 'Forensic Indicator Isolation',
    description: 'Isolate exact substrings, ports, or credential forms.',
    technicalDetail: 'Verbatim evidence excerpts mapped to source locations.',
    icon: Search,
  },
  {
    step: '05',
    name: 'RISK SCORE',
    action: 'Mathematical Calculation',
    description: 'Compute a 0–100 score with span deduplication.',
    technicalDetail: 'Assigns tier: Low, Moderate, High, or Very High.',
    icon: Calculator,
  },
  {
    step: '06',
    name: 'REPORT',
    action: 'Guidance & Escalation',
    description: 'Deliver plain-language triage steps and 1930 hotlines.',
    technicalDetail: 'Printable dossier with PII redaction & JSON export.',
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
        className={`group w-full min-w-0 text-left p-5 rounded-none border transition-all duration-[180ms] ease-tessel flex flex-col justify-between space-y-3 ${
          isSelected
            ? 'bg-surface-container border-vermilion shadow-hover-glow'
            : 'bg-surface-container-low border-outline-variant hover:border-vermilion hover:bg-surface-container'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 font-sans text-title-md font-medium text-text-primary">
            <span
              className={`w-8 h-8 rounded flex items-center justify-center border transition-colors duration-[180ms] ease-tessel ${
                isSelected
                  ? 'bg-primary text-on-primary border-primary'
                  : 'bg-surface-container text-primary border-outline-variant group-hover:border-vermilion'
              }`}
            >
              <Icon className="h-4 w-4" />
            </span>
            <span>{ws.action}</span>
          </div>
          <span
            className={`font-mono text-mono-md tabular-nums transition-colors duration-[180ms] ease-tessel ${
              isSelected ? 'text-primary font-semibold' : 'text-on-surface-variant'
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
      className="py-16 sm:py-section px-4 sm:px-gutter max-w-tessel mx-auto border-t border-outline-variant space-y-12 sm:space-y-14"
    >
      {/* Centered Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="text-mono-lg font-mono text-primary uppercase tracking-[0.14em] block">
          SECTION 04 — EXPLAINABILITY PIPELINE
        </span>
        <h2 className="font-sans font-medium text-[26px] leading-[31px] tracking-[-0.78px] sm:text-headline-lg text-text-primary">
          Every Threat Has Evidence.
        </h2>
        <p className="text-body-lg text-on-surface-variant leading-relaxed">
          See the exact indicators behind every score in 6 steps.
        </p>
      </div>

      {/* 3-Column Flow Diagram Layout (Inputs -> Central Hub -> Outputs) */}
      <div
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {/* Left Stages (01-03) */}
        <div className="lg:col-span-4 min-w-0 grid grid-cols-1 md:grid-cols-3 lg:grid-cols-1 gap-4">
          {leftSteps.map((ws, i) => renderStepButton(ws, i))}
        </div>

        {/* Center Active Stage Hub (14px outer radius accent on central hub per DESIGNSYSTEM.md) */}
        <div className="lg:col-span-4 min-w-0 order-first lg:order-none">
          <div className="bg-surface-container border border-outline-variant rounded-lg shadow-queue-card p-6 space-y-5 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-outline-variant">
              <span className="font-mono text-mono-md text-primary uppercase tracking-[0.14em] tabular-nums">
                Stage {workflowSteps[activeStep].step} // {workflowSteps[activeStep].name}
              </span>
              <button
                type="button"
                onClick={() => setIsPaused((prev) => !prev)}
                aria-label={isPaused ? 'Resume workflow auto-cycle' : 'Pause workflow auto-cycle'}
                className={`px-2.5 py-1 rounded-xs font-mono text-mono-sm uppercase tracking-[0.1em] border border-outline-variant cursor-pointer transition-colors ${
                  isPaused ? 'bg-peach text-espresso' : 'bg-mint text-mint-ink'
                }`}
              >
                {isPaused ? 'PAUSED · RESUME' : 'AUTO-CYCLE'}
              </button>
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
                    className={`py-1.5 rounded-xs font-mono text-mono-sm tabular-nums font-medium border transition-all duration-[180ms] ease-tessel ${
                      activeStep === idx
                        ? 'bg-primary text-on-primary border-primary'
                        : 'bg-surface-container-low text-on-surface-variant border-outline-variant hover:border-vermilion'
                    }`}
                  >
                    {ws.step}
                  </button>
                ))}
              </div>

              {/* Continuous Step Progress Bar */}
              <div className="h-1 w-full bg-surface-container-low rounded-full overflow-hidden border border-outline-variant">
                <div
                  key={`progress-${activeStep}-${isPaused ? 'paused' : 'running'}`}
                  className={`h-full bg-vermilion rounded-full ${
                    isPaused ? 'w-full opacity-50' : 'animate-step-progress'
                  }`}
                />
              </div>
            </div>

            {/* Animated Stage Content */}
            <div key={activeStep} className="space-y-4 animate-stage-in">
              <div className="space-y-2">
                <h3 className="font-sans text-title-lg font-medium text-text-primary tracking-[-0.01em]">
                  {workflowSteps[activeStep].action}
                </h3>
                <p className="text-body-md text-on-surface-variant leading-relaxed">
                  {workflowSteps[activeStep].description}
                </p>
              </div>

              <div className="space-y-2">
                <span className="font-mono text-mono-sm uppercase tracking-[0.14em] text-primary block">
                  Technical Execution Guarantee
                </span>
                <div className="p-3.5 rounded-none bg-surface-container-low border border-outline-variant font-mono text-xs text-on-surface leading-relaxed">
                  {workflowSteps[activeStep].technicalDetail}
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-outline-variant text-body-sm text-on-surface-variant leading-relaxed">
              Every verdict is backed by matched patterns and rule rationale.
            </div>
          </div>
        </div>

        {/* Right Stages (04-06) */}
        <div className="lg:col-span-4 min-w-0 grid grid-cols-1 md:grid-cols-3 lg:grid-cols-1 gap-4">
          {rightSteps.map((ws, i) => renderStepButton(ws, i + 3))}
        </div>
      </div>
    </section>
  );
};
