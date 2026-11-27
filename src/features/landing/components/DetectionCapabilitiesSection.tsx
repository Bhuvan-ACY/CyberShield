import React from 'react';
import { motion } from 'framer-motion';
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

interface CapabilityCard {
  id: string;
  number: string;
  icon: React.ElementType;
  title: string;
  shortDescription: string;
  detailedPoints: string[];
  statusTag: string;
  isImplemented: boolean;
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
    isImplemented: true,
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
    isImplemented: true,
  },
  {
    id: 'url-qr',
    number: '03',
    icon: Globe,
    title: 'URL & QR Code Analysis',
    shortDescription:
      'Examine suspicious links, URL characteristics, redirects where supported, and QR-code destinations.',
    detailedPoints: [
      'Homoglyph & typosquatting deobfuscation',
      'Non-standard web port & IP host detection',
      'Client-side QR image matrix decoding',
    ],
    statusTag: 'ACTIVE MODULE',
    isImplemented: true,
  },
  {
    id: 'app-metadata',
    number: '04',
    icon: Smartphone,
    title: 'Application Metadata Analysis',
    shortDescription:
      'Assess available application metadata and suspicious application characteristics.',
    detailedPoints: [
      'High-hazard permission combo auditing',
      'Unknown-source sideloading hazard flags',
      'Accessibility & SMS listener risk mapping',
    ],
    statusTag: 'ACTIVE MODULE',
    isImplemented: true,
  },
  {
    id: 'malware-static',
    number: '05',
    icon: FileCode2,
    title: 'Malware Static Analysis',
    shortDescription:
      'Examine supported file properties and static indicators to identify potential malware-related risks.',
    detailedPoints: [
      'Static APK string & manifest inspection',
      'Suspicious binary entropy & certificate flags',
      'Zero-execution safe sandbox verification',
    ],
    statusTag: 'ACTIVE MODULE',
    isImplemented: true,
  },
];

export const DetectionCapabilitiesSection: React.FC = () => {
  return (
    <section
      id="capabilities"
      className="relative py-24 sm:py-32 border-t border-neutral-800/80 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-900 border border-neutral-700/70 text-neutral-300 font-mono text-xs uppercase tracking-wider">
              <span>SECTION 03 — DEFENSE ARCHITECTURE</span>
            </div>

            <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight uppercase">
              One Platform. <br />
              Multiple Layers of Defense.
            </h2>

            <p className="text-sm sm:text-base text-neutral-400 leading-relaxed">
              Explore the security analysis capabilities supported by CyberShield. Each module operates deterministically in memory to deliver transparent, reproducible risk ratings.
            </p>
          </div>

          <Link to="/app/analyze" className="shrink-0">
            <button
              type="button"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-neutral-900 border border-neutral-700 text-neutral-200 hover:bg-neutral-800 hover:text-white transition-colors text-xs font-mono font-bold tracking-wider uppercase"
            >
              <span>RUN LIVE ENGINE</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </Link>
        </div>

        {/* 5 Dark Glassmorphism Capability Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {capabilities.map((cap) => {
            const Icon = cap.icon;

            return (
              <motion.div
                key={cap.id}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="group relative p-6 sm:p-7 rounded-2xl bg-neutral-950/80 border border-neutral-800/90 hover:border-neutral-600 transition-all duration-300 flex flex-col justify-between space-y-6 shadow-xl"
              >
                {/* Glowing Top Edge Highlight */}
                <div className="absolute top-0 left-6 right-6 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent group-hover:via-white/50 transition-all duration-300" />

                <div className="space-y-5">
                  {/* Card Header: Icon + Number */}
                  <div className="flex items-center justify-between">
                    <div className="h-12 w-12 rounded-xl bg-neutral-900 border border-neutral-700 text-neutral-200 flex items-center justify-center group-hover:bg-neutral-800 group-hover:text-white transition-colors shrink-0 shadow-none">
                      <Icon className="h-6 w-6" />
                    </div>
                    <span className="font-mono text-2xl font-black text-neutral-700 group-hover:text-neutral-500 transition-colors">
                      {cap.number}
                    </span>
                  </div>

                  {/* Title & Description */}
                  <div className="space-y-2">
                    <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight group-hover:text-neutral-200 transition-colors">
                      {cap.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
                      {cap.shortDescription}
                    </p>
                  </div>

                  {/* Detailed Capability Points */}
                  <ul className="space-y-2 pt-2 border-t border-neutral-800/80 text-xs text-neutral-400 font-sans">
                    {cap.detailedPoints.map((point, idx) => (
                      <li key={idx} className="flex items-start gap-2 leading-snug">
                        <span className="text-neutral-400 font-bold mt-0.5">•</span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Card Footer: Status Tag */}
                <div className="pt-4 border-t border-neutral-800/60 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-3xs font-mono font-bold tracking-wider text-emerald-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    {cap.statusTag}
                  </span>
                  <Link
                    to="/app/analyze"
                    className="text-xs font-mono text-neutral-500 group-hover:text-white transition-colors flex items-center gap-1"
                  >
                    <span>Test Module</span>
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </motion.div>
            );
          })}

          {/* 6th Card: Explanatory Guarantee / Privacy Card to complete 3x2 grid */}
          <div className="p-6 sm:p-7 rounded-2xl bg-neutral-950/80 border border-neutral-800/90 flex flex-col justify-between space-y-6 shadow-xl">
            <div className="space-y-4">
              <div className="h-12 w-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                  Zero-Retention Privacy Guarantee
                </h3>
                <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
                  CyberShield processes all triage payloads locally in browser memory. We never store personal messages, confidential links, or device identifiers on any remote database.
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-neutral-800/80 flex items-center justify-between text-2xs font-mono text-neutral-400">
              <span className="text-neutral-300 font-bold">CLIENT-SIDE PRIVACY CONTRACT</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
