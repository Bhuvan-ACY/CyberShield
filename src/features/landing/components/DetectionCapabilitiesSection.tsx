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
      'Examine suspicious messages, deceptive language, impersonation, and phishing indicators.',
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
      'Identify suspicious patterns associated with digital-arrest scams, coercive threats, and financial fraud.',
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
      'Examine suspicious links, URL characteristics, optional static HTML inspection, and QR destinations.',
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
      'Assess declared application permissions, publisher claims, and untrusted distribution paths.',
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
      'Evaluate extracted webpage form targets, password prompts, and suspicious redirect structures statically.',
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
      className="py-14 sm:py-20 px-4 sm:px-gutter max-w-7xl mx-auto border-t border-outline-variant/40 space-y-10 sm:space-y-12"
    >
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-2xl space-y-3">
          <span className="text-label-md font-mono text-primary uppercase tracking-wider block">
            SECTION 03 — DEFENSE ARCHITECTURE
          </span>
          <h2 className="font-mono font-bold text-headline-md sm:text-headline-lg text-text-primary">
            One Platform. Multiple Layers of Defense.
          </h2>
          <p className="text-body-md text-on-surface-variant leading-relaxed">
            Deterministic security modules delivering transparent, reproducible risk ratings.
          </p>
        </div>

        <Link to="/app/analyze" className="shrink-0">
          <Button variant="outline" size="md" className="gap-2">
            <span>RUN LIVE ENGINE</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>

      {/* Capabilities Grid (.stitch/DESIGNSYSTEM.md §6.6) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-space-lg">
        {capabilities.map((cap) => {
          const Icon = cap.icon;

          return (
            <div
              key={cap.id}
              className="group bg-surface-elevated border border-outline-variant p-7 rounded-lg flex flex-col justify-between space-y-6 card-hover"
            >
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded bg-surface-container-low border border-outline-variant flex items-center justify-center text-primary-container group-hover:bg-primary-container group-hover:text-on-primary-container transition-colors shrink-0">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-mono text-headline-md font-bold text-outline">
                    {cap.number}
                  </span>
                </div>

                <div className="space-y-2">
                  <h3 className="font-mono text-headline-sm font-semibold text-text-primary">
                    {cap.title}
                  </h3>
                  <p className="text-body-md text-on-surface-variant leading-relaxed">
                    {cap.shortDescription}
                  </p>
                </div>

                {/* Inset Structured Spec Frame */}
                <ul className="space-y-2 p-4 rounded bg-surface-container-lowest border border-outline-variant/60 text-body-sm text-on-surface-variant">
                  {cap.detailedPoints.map((point, idx) => (
                    <li key={idx} className="flex items-start gap-2 leading-snug">
                      <span className="text-primary-container font-mono font-bold">›</span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-outline-variant/60 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-label-sm font-mono font-bold tracking-wider text-primary">
                  <span className="h-1.5 w-1.5 rounded-[1px] bg-primary-container" />
                  {cap.statusTag}
                </span>
                <Link
                  to="/app/analyze"
                  className="inline-flex items-center gap-1.5 text-label-md font-mono text-primary hover:underline"
                >
                  <span>Test Module</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          );
        })}

        {/* 6th Card: Zero-Retention Privacy Guarantee */}
        <div className="bg-surface-container border border-outline-variant p-7 rounded-lg flex flex-col justify-between space-y-6 card-hover">
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <span className="font-mono text-label-md text-primary uppercase">PRIVACY CONTRACT</span>
            </div>
            <div className="space-y-2">
              <h3 className="font-mono text-headline-sm font-semibold text-text-primary">
                Zero-Retention Privacy Guarantee
              </h3>
              <p className="text-body-md text-on-surface-variant leading-relaxed">
                CyberShield processes triage payloads locally in browser memory. We never store personal messages, confidential links, or device identifiers in cloud databases.
              </p>
            </div>
            <div className="p-4 rounded bg-surface-container-lowest border border-outline-variant/60 font-mono text-xs text-primary leading-relaxed">
              CLIENT MEMORY ONLY · NO UNREQUESTED NETWORK FETCHES · EXPLICIT OPT-IN FOR STATIC WEBSITE INSPECTION
            </div>
          </div>

          <div className="pt-4 border-t border-outline-variant/60 flex items-center justify-between text-label-md font-mono text-on-surface-variant">
            <span className="text-primary font-semibold">VERIFIED CLIENT ARCHITECTURE</span>
            <CheckCircle2 className="h-4 w-4 text-primary-container shrink-0" />
          </div>
        </div>
      </div>
    </section>
  );
};
