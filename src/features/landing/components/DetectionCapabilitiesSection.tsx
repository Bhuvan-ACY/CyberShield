import React from 'react';
import {
  MessageSquareWarning,
  ShieldAlert,
  Globe,
  Smartphone,
  FileCode2,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';

interface CapabilityCard {
  id: string;
  number: string;
  icon: React.ElementType;
  title: string;
  shortDescription: string;
  detailedPoints: string[];
  statusTag: string;
}

const capabilities: CapabilityCard[] = [
  {
    id: 'phishing',
    number: '01',
    icon: MessageSquareWarning,
    title: 'Phishing & Message Analysis',
    shortDescription:
      'Detects deceptive language, impersonation, and phishing.',
    detailedPoints: [
      'Banking & utility impersonation detection',
      'Artificial urgency & coercion scoring',
      'Credential & OTP harvesting heuristics',
    ],
    statusTag: 'ACTIVE MODULE',
  },
  {
    id: 'digital-arrest',
    number: '02',
    icon: ShieldAlert,
    title: 'Digital Arrest & Financial Fraud',
    shortDescription:
      'Identifies digital-arrest coercion and financial fraud.',
    detailedPoints: [
      'Law enforcement & customs impersonation',
      'Fake arrest warrants & video call coercion',
      'Golden-hour 1930 escalation protocols',
    ],
    statusTag: 'ACTIVE MODULE',
  },
  {
    id: 'url-qr',
    number: '03',
    icon: Globe,
    title: 'URL & QR Code Analysis',
    shortDescription:
      'Inspects URLs, QR targets, and optional static HTML.',
    detailedPoints: [
      'Homoglyph & typosquatting deobfuscation',
      'Optional SSRF-restricted static HTML inspection',
      'Client-side QR image matrix decoding',
    ],
    statusTag: 'ACTIVE MODULE',
  },
  {
    id: 'app-metadata',
    number: '04',
    icon: Smartphone,
    title: 'Application Metadata Analysis',
    shortDescription:
      'Audits app permissions and untrusted install paths.',
    detailedPoints: [
      'High-hazard permission combo auditing',
      'Unknown-source sideloading hazard flags',
      'Accessibility & SMS listener risk mapping',
    ],
    statusTag: 'ACTIVE MODULE',
  },
  {
    id: 'malware-static',
    number: '05',
    icon: FileCode2,
    title: 'Static Content & Payload Hygiene',
    shortDescription:
      'Checks extracted form targets and redirects statically.',
    detailedPoints: [
      'Cross-origin credential form detection',
      'Brand impersonation inside page copy',
      'Zero-execution static text rendering',
    ],
    statusTag: 'ACTIVE MODULE',
  },
];

export const DetectionCapabilitiesSection: React.FC = () => {
  return (
    <section
      id="capabilities"
      className="py-16 sm:py-section px-4 sm:px-gutter max-w-tessel mx-auto border-t border-outline-variant space-y-10 sm:space-y-12"
    >
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-2xl space-y-3">
          <span className="text-mono-lg font-mono text-primary uppercase tracking-[0.14em] block">
            SECTION 03 — DEFENSE ARCHITECTURE
          </span>
          <h2 className="font-sans font-medium text-[26px] leading-[31px] tracking-[-0.78px] sm:text-headline-lg text-text-primary">
            One Platform. Multiple Layers of Defense.
          </h2>
          <p className="text-body-md text-on-surface-variant leading-relaxed">
            Deterministic modules for transparent risk ratings.
          </p>
        </div>

        <Link to="/app/analyze" className="shrink-0">
          <Button variant="outline" size="md" className="gap-2">
            <span>RUN LIVE ENGINE</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-[180ms] ease-tessel group-hover:translate-x-0.5" />
          </Button>
        </Link>
      </div>

      {/* Capabilities Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {capabilities.map((cap) => {
          const Icon = cap.icon;

          return (
            <div
              key={cap.id}
              className="group min-w-0 bg-surface-container border border-outline-variant p-7 rounded-none flex flex-col justify-between space-y-6 card-hover"
            >
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded bg-surface-container-low border border-outline-variant flex items-center justify-center text-primary group-hover:border-vermilion transition-colors duration-[180ms] ease-tessel shrink-0">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-mono text-mono-lg text-on-surface-variant tabular-nums">
                    {cap.number}
                  </span>
                </div>

                <div className="space-y-2">
                  <h3 className="font-sans text-title-lg font-medium text-text-primary tracking-[-0.01em]">
                    {cap.title}
                  </h3>
                  <p className="text-body-md text-on-surface-variant leading-relaxed">
                    {cap.shortDescription}
                  </p>
                </div>

                {/* Inset Structured Spec Frame */}
                <ul className="space-y-2 p-4 rounded-none bg-surface-container-low border border-outline-variant text-body-sm text-on-surface-variant">
                  {cap.detailedPoints.map((point, idx) => (
                    <li key={idx} className="flex items-start gap-2 leading-snug">
                      <span className="text-primary font-mono font-bold">›</span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-outline-variant flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold uppercase tracking-[0.09em] text-mint-ink">
                  <span className="h-2 w-2 rounded-full bg-emerald-tessel" />
                  {cap.statusTag}
                </span>
                <Link
                  to="/app/analyze"
                  className="inline-flex items-center gap-1.5 text-mono-md font-mono uppercase tracking-[0.12em] text-primary hover:underline"
                >
                  <span>Test Module</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          );
        })}

        {/* 6th Card: Zero-Retention Privacy Guarantee */}
        <div className="min-w-0 bg-peach/45 dark:bg-surface-container-high border border-outline-variant p-7 rounded-none flex flex-col justify-between space-y-6 card-hover">
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded bg-primary text-on-primary flex items-center justify-center shrink-0">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <span className="font-mono text-mono-md text-primary uppercase tracking-[0.14em]">
                PRIVACY CONTRACT
              </span>
            </div>
            <div className="space-y-2">
              <h3 className="font-sans text-title-lg font-medium text-text-primary tracking-[-0.01em]">
                Zero-Retention Privacy Guarantee
              </h3>
              <p className="text-body-md text-on-surface-variant leading-relaxed">
                Triage runs locally in browser memory with zero database storage.
              </p>
            </div>
            <div className="p-4 rounded-none bg-surface-container border border-outline-variant font-mono text-mono-sm uppercase tracking-[0.1em] text-on-surface leading-relaxed">
              CLIENT MEMORY ONLY · NO UNREQUESTED NETWORK FETCHES · EXPLICIT OPT-IN FOR STATIC WEBSITE INSPECTION
            </div>
          </div>

          <div className="pt-4 border-t border-outline-variant flex items-center justify-between text-mono-md font-mono uppercase tracking-[0.12em] text-on-surface-variant">
            <span className="text-mint-ink font-semibold">VERIFIED CLIENT ARCHITECTURE</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-tessel shrink-0" />
          </div>
        </div>
      </div>
    </section>
  );
};
