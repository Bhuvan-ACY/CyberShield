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
    step: '01 / SMS',
    icon: MessageSquareWarning,
    title: 'Message Triage',
    description: 'Flags phishing lures, fake KYC deadlines, and OTP theft.',
    sampleLabel: 'TRIGGER: URGENCY_COERCION',
  },
  {
    id: 'url',
    step: '02 / URL',
    icon: Globe,
    title: 'URL Forensics',
    description: 'Catches homoglyphs, raw IPs, odd ports, and @ spoofing.',
    sampleLabel: 'TRIGGER: LOOKALIKE_APEX',
  },
  {
    id: 'apk',
    step: '03 / APK',
    icon: Smartphone,
    title: 'App Hygiene',
    description: 'Audits APK installs requesting Accessibility and SMS access.',
    sampleLabel: 'TRIGGER: ACCESSIBILITY_ABUSE',
  },
  {
    id: 'arrest',
    step: '04 / 1930',
    icon: ShieldAlert,
    title: 'Digital Arrest Defense',
    description: 'Spots fake police video coercion and connects to 1930.',
    sampleLabel: 'PROTOCOL: GOLDEN_HOUR_1930',
  },
];

export const BeyondVisibleThreatSection: React.FC = () => {
  const [activeInspector, setActiveInspector] = useState<'message' | 'url' | 'app'>('message');

  return (
    <section
      id="visible-threat"
      className="py-16 sm:py-section px-4 sm:px-gutter max-w-tessel mx-auto border-t border-outline-variant space-y-12 sm:space-y-14"
    >
      {/* Section Header */}
      <div className="max-w-2xl space-y-3">
        <span className="text-mono-lg font-mono text-primary uppercase tracking-[0.14em] block">
          SECTION 02 — THREAT FORENSICS
        </span>
        <h2 className="font-sans font-medium text-[26px] leading-[31px] tracking-[-0.78px] sm:text-headline-lg text-text-primary">
          Beyond the Visible Threat
        </h2>
        <p className="text-body-lg text-on-surface-variant leading-relaxed">
          Uncover hidden indicators in messages, links, and apps.
        </p>
      </div>

      {/* 4-Column Architectural Grid with Uniform 1px Hairline Dividers */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-px bg-outline-variant border border-outline-variant">
        {threatPillars.map((pillar) => {
          const Icon = pillar.icon;
          return (
            <div
              key={pillar.id}
              className="min-w-0 p-6 bg-surface-container flex flex-col justify-between transition-colors duration-[180ms] ease-tessel hover:bg-surface-container-high group"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <span className="font-mono text-mono-md uppercase tracking-[0.14em] text-on-surface-variant tabular-nums">
                    {pillar.step}
                  </span>
                  <div className="w-9 h-9 rounded bg-surface-container-low border border-outline-variant flex items-center justify-center text-primary group-hover:border-vermilion transition-colors duration-[180ms] ease-tessel">
                    <Icon className="h-4 w-4" />
                  </div>
                </div>
                <h3 className="font-sans text-title-lg font-medium text-text-primary mb-2 tracking-[-0.01em]">
                  {pillar.title}
                </h3>
                <p className="text-body-sm text-on-surface-variant leading-relaxed">
                  {pillar.description}
                </p>
              </div>
              <div className="mt-6 px-3 py-2 bg-surface-container-low rounded-xs border border-outline-variant font-mono text-xs font-semibold uppercase tracking-[0.09em] text-primary truncate">
                {pillar.sampleLabel}
              </div>
            </div>
          );
        })}
      </div>

      {/* Interactive Threat Inspection Terminal */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Vector Selector Tabs (Left Col) */}
        <div className="lg:col-span-4 min-w-0 space-y-3">
          <span className="text-mono-md uppercase tracking-[0.14em] text-on-surface-variant font-mono block mb-2">
            Select Threat Surface
          </span>

          <button
            type="button"
            onClick={() => setActiveInspector('message')}
            className={`group w-full text-left p-4 rounded-none border transition-all duration-[180ms] ease-tessel flex items-center justify-between gap-3.5 ${
              activeInspector === 'message'
                ? 'bg-surface-container border-vermilion text-text-primary shadow-hover-glow'
                : 'bg-surface-container-low border-outline-variant text-on-surface-variant hover:border-vermilion hover:text-on-surface'
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`p-2 rounded border transition-colors duration-[180ms] ease-tessel shrink-0 ${
                  activeInspector === 'message'
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-surface-container border-outline-variant text-primary group-hover:border-vermilion'
                }`}
              >
                <MessageSquareWarning className="h-4 w-4" />
              </div>
              <div className="font-sans font-medium text-title-md text-text-primary">
                Social Engineering &amp; SMS
              </div>
            </div>
            <ChevronRight
              className={`h-4 w-4 shrink-0 transition-transform duration-[180ms] ease-tessel ${
                activeInspector === 'message' ? 'text-primary translate-x-0.5' : 'text-outline'
              }`}
            />
          </button>

          <button
            type="button"
            onClick={() => setActiveInspector('url')}
            className={`group w-full text-left p-4 rounded-none border transition-all duration-[180ms] ease-tessel flex items-center justify-between gap-3.5 ${
              activeInspector === 'url'
                ? 'bg-surface-container border-vermilion text-text-primary shadow-hover-glow'
                : 'bg-surface-container-low border-outline-variant text-on-surface-variant hover:border-vermilion hover:text-on-surface'
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`p-2 rounded border transition-colors duration-[180ms] ease-tessel shrink-0 ${
                  activeInspector === 'url'
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-surface-container border-outline-variant text-primary group-hover:border-vermilion'
                }`}
              >
                <Globe className="h-4 w-4" />
              </div>
              <div className="font-sans font-medium text-title-md text-text-primary">
                Deceptive Lookalike URLs
              </div>
            </div>
            <ChevronRight
              className={`h-4 w-4 shrink-0 transition-transform duration-[180ms] ease-tessel ${
                activeInspector === 'url' ? 'text-primary translate-x-0.5' : 'text-outline'
              }`}
            />
          </button>

          <button
            type="button"
            onClick={() => setActiveInspector('app')}
            className={`group w-full text-left p-4 rounded-none border transition-all duration-[180ms] ease-tessel flex items-center justify-between gap-3.5 ${
              activeInspector === 'app'
                ? 'bg-surface-container border-vermilion text-text-primary shadow-hover-glow'
                : 'bg-surface-container-low border-outline-variant text-on-surface-variant hover:border-vermilion hover:text-on-surface'
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`p-2 rounded border transition-colors duration-[180ms] ease-tessel shrink-0 ${
                  activeInspector === 'app'
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-surface-container border-outline-variant text-primary group-hover:border-vermilion'
                }`}
              >
                <Smartphone className="h-4 w-4" />
              </div>
              <div className="font-sans font-medium text-title-md text-text-primary">
                Malicious APK Sideloading
              </div>
            </div>
            <ChevronRight
              className={`h-4 w-4 shrink-0 transition-transform duration-[180ms] ease-tessel ${
                activeInspector === 'app' ? 'text-primary translate-x-0.5' : 'text-outline'
              }`}
            />
          </button>
        </div>

        {/* Static Forensic Terminal Panel (Right Col) */}
        <div className="lg:col-span-8 min-w-0">
          <div className="rounded-none bg-surface-container border border-outline-variant overflow-hidden">
            {/* Terminal Titlebar */}
            <div className="px-5 py-3 bg-surface-container-low border-b border-outline-variant flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-2 h-2 rounded-full bg-vermilion inline-block shrink-0" />
                <span className="font-mono text-mono-md font-semibold uppercase tracking-[0.1em] text-on-surface-variant truncate">
                  FORENSIC_TRIAGE_RUNNER // STATIC PARSER
                </span>
              </div>
              <span className="font-mono text-xs sm:text-[13px] font-semibold uppercase tracking-[0.09em] px-3 py-1 rounded-xs bg-mint text-mint-ink border border-mint-ink/35 shrink-0">
                IN-MEMORY
              </span>
            </div>

            {/* Terminal Content Body */}
            <div className="p-5 sm:p-8 space-y-6 animate-stage-in" key={activeInspector}>
              {activeInspector === 'message' && (
                <div className="space-y-5">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-mono-md font-mono uppercase tracking-[0.14em] text-on-surface-variant">
                        Intercepted Inbound SMS
                      </span>
                      <Badge variant="critical" size="sm">
                        HIGH-RISK PHISHING
                      </Badge>
                    </div>
                    <div className="p-4 rounded-none bg-surface-container-low border border-outline-variant font-mono text-xs sm:text-sm text-on-surface leading-[1.85] break-words select-all">
                      &quot;URGENT: SBI Account will be blocked today due to pending KYC verification. Click to update immediately:{' '}
                      <span className="text-error underline font-semibold break-all">
                        http://sbi-kyc-update.support-login.top/auth
                      </span>&quot;
                    </div>
                  </div>

                  <div className="space-y-3 pt-1">
                    <span className="text-mono-md font-mono uppercase tracking-[0.14em] text-on-surface-variant block">
                      Isolated Heuristic Markers
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="p-4 rounded-none bg-error-container/50 border border-error/40 text-xs space-y-1">
                        <div className="font-mono font-medium text-error flex items-center gap-1.5 uppercase tracking-[0.08em]">
                          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                          <span>Artificial Urgency Coercion</span>
                        </div>
                        <p className="text-on-surface-variant text-body-sm leading-relaxed">
                          Matched tokens: &quot;URGENT&quot;, &quot;blocked today&quot;, &quot;immediately&quot;
                        </p>
                      </div>

                      <div className="p-4 rounded-none bg-peach/45 dark:bg-surface-container-high border border-outline-variant text-xs space-y-1">
                        <div className="font-mono font-medium text-primary flex items-center gap-1.5 uppercase tracking-[0.08em]">
                          <Globe className="h-3.5 w-3.5 shrink-0" />
                          <span>High-Risk TLD &amp; Spoofed Subdomain</span>
                        </div>
                        <p className="text-on-surface-variant text-body-sm leading-relaxed">
                          Apex domain is &quot;support-login.top&quot;, not official &quot;onlinesbi.sbi&quot;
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
                      <span className="text-mono-md font-mono uppercase tracking-[0.14em] text-on-surface-variant">
                        Suspicious Web Address
                      </span>
                      <Badge variant="critical" size="sm">
                        ANOMALIES DETECTED
                      </Badge>
                    </div>
                    <div className="p-4 rounded-none bg-surface-container-low border border-outline-variant font-mono text-xs sm:text-sm text-on-surface leading-[1.85] break-all select-all">
                      https://secure-login.hdfcbank.com
                      <span className="text-primary font-bold">@</span>
                      <span className="text-error font-bold">192.168.1.1:9090</span>/netbanking/auth
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs tabular-nums">
                    <div className="p-3 rounded-none bg-surface-container-low border border-outline-variant">
                      <span className="block text-mono-sm text-on-surface-variant uppercase tracking-[0.12em]">PROTOCOL</span>
                      <span className="font-semibold text-on-surface">HTTPS</span>
                    </div>
                    <div className="p-3 rounded-none bg-surface-container-low border border-outline-variant">
                      <span className="block text-mono-sm text-on-surface-variant uppercase tracking-[0.12em]">PORT</span>
                      <span className="font-semibold text-primary">9090 (Non-std)</span>
                    </div>
                    <div className="p-3 rounded-none bg-surface-container-low border border-outline-variant">
                      <span className="block text-mono-sm text-on-surface-variant uppercase tracking-[0.12em]">HOST TYPE</span>
                      <span className="font-semibold text-error">Raw IPv4</span>
                    </div>
                    <div className="p-3 rounded-none bg-surface-container-low border border-outline-variant">
                      <span className="block text-mono-sm text-on-surface-variant uppercase tracking-[0.12em]">SYNTAX ATTACK</span>
                      <span className="font-semibold text-error">@ Misdirection</span>
                    </div>
                  </div>
                </div>
              )}

              {activeInspector === 'app' && (
                <div className="space-y-5">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-mono-md font-mono uppercase tracking-[0.14em] text-on-surface-variant">
                        Sideloaded Package Metadata
                      </span>
                      <Badge variant="high" size="sm">
                        HIGH-HAZARD RISK
                      </Badge>
                    </div>
                    <div className="p-4 rounded-none bg-surface-container-low border border-outline-variant font-mono text-xs sm:text-sm text-on-surface leading-[1.85]">
                      Package: <strong className="text-text-primary">com.mumbai.police.digital.warrant.support</strong>
                      <br />
                      Install Source: <span className="text-error">Browser Sideload (Unknown Sources)</span>
                    </div>
                  </div>

                  <div className="p-4 rounded-none bg-error-container/50 border border-error/40 text-xs space-y-2">
                    <span className="font-mono font-semibold text-error uppercase tracking-[0.12em] block">
                      Dangerous Privileges Requested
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
              <div className="pt-3 flex items-center gap-2 text-body-sm text-on-surface-variant border-t border-outline-variant">
                <CheckCircle2 className="h-4 w-4 text-mint-ink shrink-0" />
                <span>
                  Inputs stay inert strings; passive URL checks make zero network calls.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
