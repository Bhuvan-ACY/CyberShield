import React, { useState } from 'react';
import {
  AlertTriangle,
  Globe,
  MessageSquareWarning,
  Smartphone,
  ShieldAlert,
  CheckCircle2,
  ChevronRight,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';

const threatPillars = [
  {
    id: 'sms',
    icon: MessageSquareWarning,
    title: 'Message Triage',
    description: 'Detects phishing lures, artificial KYC deadlines, and OTP theft prompts.',
    sampleLabel: 'TRIGGER: URGENCY_COERCION',
  },
  {
    id: 'url',
    icon: Globe,
    title: 'URL Forensics',
    description: 'Flags homoglyphs, raw IPv4 hostnames, non-standard ports, and @ spoofing.',
    sampleLabel: 'TRIGGER: LOOKALIKE_APEX',
  },
  {
    id: 'apk',
    icon: Smartphone,
    title: 'App Hygiene',
    description: 'Audits sideloaded APK installs requesting Accessibility and SMS read access.',
    sampleLabel: 'TRIGGER: ACCESSIBILITY_ABUSE',
  },
  {
    id: 'arrest',
    icon: ShieldAlert,
    title: 'Digital Arrest Defense',
    description: 'Identifies fake CBI/Police video coercion and connects victims to 1930.',
    sampleLabel: 'PROTOCOL: GOLDEN_HOUR_1930',
  },
];

export const BeyondVisibleThreatSection: React.FC = () => {
  const [activeInspector, setActiveInspector] = useState<'message' | 'url' | 'app'>('message');

  return (
    <section
      id="visible-threat"
      className="py-14 sm:py-20 px-4 sm:px-gutter max-w-7xl mx-auto border-t border-outline-variant/40 space-y-10 sm:space-y-14"
    >
      {/* Section Header */}
      <div className="max-w-3xl space-y-3">
        <span className="text-label-md font-mono text-primary uppercase tracking-wider block">
          SECTION 02 — THREAT FORENSICS
        </span>
        <h2 className="font-mono font-bold text-headline-md sm:text-headline-lg text-text-primary">
          Beyond the Visible Threat
        </h2>
        <p className="text-body-lg text-on-surface-variant leading-relaxed">
          Examine suspicious messages, deceptive links, and untrusted apps to uncover hidden threat indicators.
        </p>
      </div>

      {/* 4-Column Feature Grid (.stitch/DESIGNSYSTEM.md §6.5) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-space-md">
        {threatPillars.map((pillar) => {
          const Icon = pillar.icon;
          return (
            <div
              key={pillar.id}
              className="bg-surface-elevated border border-outline-variant p-6 rounded-lg flex flex-col justify-between card-hover group"
            >
              <div>
                <div className="w-10 h-10 rounded bg-surface-container-low border border-outline-variant flex items-center justify-center text-primary-container mb-4 group-hover:bg-primary-container group-hover:text-on-primary-container transition-colors">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-mono text-headline-sm font-semibold text-text-primary mb-2">
                  {pillar.title}
                </h3>
                <p className="text-body-sm text-on-surface-variant leading-relaxed">
                  {pillar.description}
                </p>
              </div>
              <div className="mt-6 px-3 py-2.5 bg-surface-container-lowest rounded border border-outline-variant/60 font-mono text-[11px] text-primary truncate">
                {pillar.sampleLabel}
              </div>
            </div>
          );
        })}
      </div>

      {/* Interactive Threat Inspection Terminal */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Vector Selector Tabs (Left Col) */}
        <div className="lg:col-span-4 space-y-3">
          <span className="text-label-md uppercase tracking-wider text-on-surface-variant font-mono font-semibold block mb-2">
            Select Threat Surface:
          </span>

          <button
            type="button"
            onClick={() => setActiveInspector('message')}
            className={`group w-full text-left p-4 rounded-lg border transition-colors flex items-center justify-between gap-3.5 ${
              activeInspector === 'message'
                ? 'bg-surface-container border-primary-container text-text-primary'
                : 'bg-surface-elevated border-outline-variant text-on-surface-variant hover:border-primary-container hover:text-on-surface'
            }`}
          >
            <div className="flex items-start gap-3">
              <div
                className={`p-2 rounded border transition-colors shrink-0 ${
                  activeInspector === 'message'
                    ? 'bg-primary-container text-on-primary-container border-primary-container'
                    : 'bg-surface-container-low border-outline-variant text-primary-container group-hover:bg-primary-container group-hover:text-on-primary-container'
                }`}
              >
                <MessageSquareWarning className="h-4 w-4" />
              </div>
              <div className="space-y-1">
                <div className="font-mono font-semibold text-sm text-text-primary">
                  Social Engineering &amp; SMS
                </div>
                <div className="text-body-sm text-on-surface-variant leading-snug">
                  Impersonation, coercive urgency, OTP harvest prompts
                </div>
              </div>
            </div>
            <ChevronRight
              className={`h-4 w-4 shrink-0 ${
                activeInspector === 'message' ? 'text-primary-container' : 'text-outline'
              }`}
            />
          </button>

          <button
            type="button"
            onClick={() => setActiveInspector('url')}
            className={`group w-full text-left p-4 rounded-lg border transition-colors flex items-center justify-between gap-3.5 ${
              activeInspector === 'url'
                ? 'bg-surface-container border-primary-container text-text-primary'
                : 'bg-surface-elevated border-outline-variant text-on-surface-variant hover:border-primary-container hover:text-on-surface'
            }`}
          >
            <div className="flex items-start gap-3">
              <div
                className={`p-2 rounded border transition-colors shrink-0 ${
                  activeInspector === 'url'
                    ? 'bg-primary-container text-on-primary-container border-primary-container'
                    : 'bg-surface-container-low border-outline-variant text-primary-container group-hover:bg-primary-container group-hover:text-on-primary-container'
                }`}
              >
                <Globe className="h-4 w-4" />
              </div>
              <div className="space-y-1">
                <div className="font-mono font-semibold text-sm text-text-primary">
                  Deceptive Lookalike URLs
                </div>
                <div className="text-body-sm text-on-surface-variant leading-snug">
                  Homoglyphs, raw IP hostnames, '@' authentication syntax
                </div>
              </div>
            </div>
            <ChevronRight
              className={`h-4 w-4 shrink-0 ${
                activeInspector === 'url' ? 'text-primary-container' : 'text-outline'
              }`}
            />
          </button>

          <button
            type="button"
            onClick={() => setActiveInspector('app')}
            className={`group w-full text-left p-4 rounded-lg border transition-colors flex items-center justify-between gap-3.5 ${
              activeInspector === 'app'
                ? 'bg-surface-container border-primary-container text-text-primary'
                : 'bg-surface-elevated border-outline-variant text-on-surface-variant hover:border-primary-container hover:text-on-surface'
            }`}
          >
            <div className="flex items-start gap-3">
              <div
                className={`p-2 rounded border transition-colors shrink-0 ${
                  activeInspector === 'app'
                    ? 'bg-primary-container text-on-primary-container border-primary-container'
                    : 'bg-surface-container-low border-outline-variant text-primary-container group-hover:bg-primary-container group-hover:text-on-primary-container'
                }`}
              >
                <Smartphone className="h-4 w-4" />
              </div>
              <div className="space-y-1">
                <div className="font-mono font-semibold text-sm text-text-primary">
                  Malicious APK Sideloading
                </div>
                <div className="text-body-sm text-on-surface-variant leading-snug">
                  High-hazard Android permissions &amp; fake publisher tags
                </div>
              </div>
            </div>
            <ChevronRight
              className={`h-4 w-4 shrink-0 ${
                activeInspector === 'app' ? 'text-primary-container' : 'text-outline'
              }`}
            />
          </button>
        </div>

        {/* Static Forensic Terminal Panel (Right Col) */}
        <div className="lg:col-span-8">
          <div className="rounded-xl bg-surface-container-low border border-outline-variant overflow-hidden">
            {/* Terminal Titlebar */}
            <div className="px-5 py-3 bg-surface-container-lowest border-b border-outline-variant flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-[2px] bg-primary-container inline-block" />
                <span className="font-mono text-label-md text-on-surface-variant">
                  FORENSIC_TRIAGE_RUNNER // STATIC PARSER
                </span>
              </div>
              <span className="font-mono text-label-sm text-primary">IN-MEMORY</span>
            </div>

            {/* Terminal Content Body */}
            <div className="p-4 sm:p-8 space-y-6">
              {activeInspector === 'message' && (
                <div className="space-y-5">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-label-md font-mono uppercase text-on-surface-variant">
                        Intercepted Inbound SMS:
                      </span>
                      <Badge variant="critical" size="sm">
                        HIGH-RISK PHISHING
                      </Badge>
                    </div>
                    <div className="p-4 rounded bg-surface-container-lowest border border-outline-variant font-mono text-xs sm:text-sm text-on-surface leading-[1.9] break-words select-all">
                      "URGENT: SBI Account will be blocked today due to pending KYC verification. Click to update immediately:{' '}
                      <span className="text-error underline font-bold break-all">
                        http://sbi-kyc-update.support-login.top/auth
                      </span>"
                    </div>
                  </div>

                  <div className="space-y-3 pt-1">
                    <span className="text-label-md font-mono uppercase tracking-wider text-on-surface-variant block">
                      Isolated Heuristic Markers:
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="p-3.5 rounded-lg bg-error-container/40 border border-error/40 text-xs space-y-1">
                        <div className="font-mono font-bold text-error flex items-center gap-1.5">
                          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                          <span>Artificial Urgency Coercion</span>
                        </div>
                        <p className="text-on-surface-variant text-body-sm leading-relaxed">
                          Matched tokens: "URGENT", "blocked today", "immediately"
                        </p>
                      </div>

                      <div className="p-3.5 rounded-lg bg-surface-container border border-tertiary-container/40 text-xs space-y-1">
                        <div className="font-mono font-bold text-tertiary-container flex items-center gap-1.5">
                          <Globe className="h-3.5 w-3.5 shrink-0" />
                          <span>High-Risk TLD &amp; Spoofed Subdomain</span>
                        </div>
                        <p className="text-on-surface-variant text-body-sm leading-relaxed">
                          Apex domain is "support-login.top", not official "onlinesbi.sbi"
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeInspector === 'url' && (
                <div className="space-y-5">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-label-md font-mono uppercase text-on-surface-variant">
                        Suspicious Web Address:
                      </span>
                      <Badge variant="critical" size="sm">
                        ANOMALIES DETECTED
                      </Badge>
                    </div>
                    <div className="p-4 rounded bg-surface-container-lowest border border-outline-variant font-mono text-xs sm:text-sm text-on-surface leading-[1.9] break-all select-all">
                      https://secure-login.hdfcbank.com
                      <span className="text-tertiary-container font-bold">@</span>
                      <span className="text-error font-bold">192.168.1.1:9090</span>/netbanking/auth
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs">
                    <div className="p-3 rounded bg-surface-container border border-outline-variant">
                      <span className="block text-label-sm text-on-surface-variant uppercase">PROTOCOL</span>
                      <span className="font-bold text-on-surface">HTTPS</span>
                    </div>
                    <div className="p-3 rounded bg-surface-container border border-outline-variant">
                      <span className="block text-label-sm text-on-surface-variant uppercase">PORT</span>
                      <span className="font-bold text-tertiary-container">9090 (Non-std)</span>
                    </div>
                    <div className="p-3 rounded bg-surface-container border border-outline-variant">
                      <span className="block text-label-sm text-on-surface-variant uppercase">HOST TYPE</span>
                      <span className="font-bold text-error">Raw IPv4</span>
                    </div>
                    <div className="p-3 rounded bg-surface-container border border-outline-variant">
                      <span className="block text-label-sm text-on-surface-variant uppercase">SYNTAX ATTACK</span>
                      <span className="font-bold text-error">@ Misdirection</span>
                    </div>
                  </div>
                </div>
              )}

              {activeInspector === 'app' && (
                <div className="space-y-5">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-label-md font-mono uppercase text-on-surface-variant">
                        Sideloaded Package Metadata:
                      </span>
                      <Badge variant="high" size="sm">
                        HIGH-HAZARD RISK
                      </Badge>
                    </div>
                    <div className="p-4 rounded bg-surface-container-lowest border border-outline-variant font-mono text-xs sm:text-sm text-on-surface leading-[1.9]">
                      Package: <strong className="text-text-primary">com.mumbai.police.digital.warrant.support</strong>
                      <br />
                      Install Source: <span className="text-error">Browser Sideload (Unknown Sources)</span>
                    </div>
                  </div>

                  <div className="p-4 rounded-lg bg-error-container/40 border border-error/40 text-xs space-y-2">
                    <span className="font-mono font-bold text-error block">
                      Dangerous Privileges Requested:
                    </span>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-body-sm text-on-surface font-mono">
                      <li>• BIND_ACCESSIBILITY_SERVICE</li>
                      <li>• READ_SMS &amp; RECEIVE_SMS</li>
                      <li>• SYSTEM_ALERT_WINDOW (Overlay)</li>
                      <li>• BIND_NOTIFICATION_LISTENER</li>
                    </ul>
                  </div>
                </div>
              )}

              {/* Footer Assurance Notice */}
              <div className="pt-3 flex items-center gap-2 text-body-sm font-mono text-on-surface-variant border-t border-outline-variant">
                <CheckCircle2 className="h-4 w-4 text-primary-container shrink-0" />
                <span>
                  CyberShield treats all user input as inert string literals. Passive URL parsing never pings external servers.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
