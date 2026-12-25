import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Lock, Calculator, AlertTriangle, FileText, Database, Cpu, EyeOff, Globe, Smartphone, ShieldAlert, CheckCircle2 } from 'lucide-react';

interface PrivacyPillar {
  id: string;
  step: string;
  title: string;
  badge: string;
  summary: string;
  guarantee: string;
  icon: React.ElementType;
}

interface LimitationItem {
  id: string;
  step: string;
  title: string;
  scopeTag: string;
  whatItDoes: string;
  boundary: string;
  icon: React.ElementType;
}

const PRIVACY_PILLARS: PrivacyPillar[] = [
  {
    id: 'memory',
    step: '01',
    title: 'Zero Database Logging',
    badge: 'IN-MEMORY ONLY',
    summary: 'Submitted messages, links, and QR images stay strictly in browser memory.',
    guarantee: 'Nothing is written to cloud storage or database tables during passive analysis.',
    icon: Database,
  },
  {
    id: 'no-llm',
    step: '02',
    title: 'No Third-Party AI APIs',
    badge: 'OFFLINE RULES',
    summary: 'All heuristic scoring runs locally using deterministic TypeScript rules.',
    guarantee: 'Personal texts and credentials are never sent to external LLM or AI providers.',
    icon: Cpu,
  },
  {
    id: 'no-trackers',
    step: '03',
    title: 'No Tracking Pixels',
    badge: 'ZERO SURVEILLANCE',
    summary: 'Zero advertising trackers, behavioral cookies, or session recorders.',
    guarantee: 'Only your light/dark theme preference is stored locally in browser storage.',
    icon: EyeOff,
  },
];

const LIMITATIONS: LimitationItem[] = [
  {
    id: 'url-scope',
    step: '01',
    title: 'Passive URL vs. Website Inspection',
    scopeTag: 'NETWORK BOUNDARY',
    whatItDoes: 'Passive URL checks inspect link structure offline without contacting the site.',
    boundary: 'Optional Website Inspection fetches static HTML only with consent—no scripts or forms.',
    icon: Globe,
  },
  {
    id: 'app-scope',
    step: '02',
    title: 'App Metadata Only',
    scopeTag: 'STATIC AUDIT',
    whatItDoes: 'Evaluates declared Android permissions and installation sources.',
    boundary: 'Does not decompile APK binaries or inspect runtime device behavior.',
    icon: Smartphone,
  },
  {
    id: 'safety-scope',
    step: '03',
    title: 'Heuristics Are Not Proof of Safety',
    scopeTag: 'ADVISORY LIMIT',
    whatItDoes: 'Flags known phishing, digital arrest, and spoofing indicators.',
    boundary: 'New or targeted scams may bypass rules. Always verify via official channels.',
    icon: ShieldAlert,
  },
];

export const AboutPage: React.FC = () => {
  const [activePrivacyId, setActivePrivacyId] = useState<string>('memory');
  const [activeLimitationId, setActiveLimitationId] = useState<string>('url-scope');

  const activePrivacy = PRIVACY_PILLARS.find((p) => p.id === activePrivacyId) || PRIVACY_PILLARS[0];
  const activeLimitation = LIMITATIONS.find((l) => l.id === activeLimitationId) || LIMITATIONS[0];

  const scoringTiers = [
    { range: '0–24', tier: 'Low Risk', variant: 'low' as const, meaning: 'No significant threat markers found.' },
    { range: '25–49', tier: 'Moderate Risk', variant: 'moderate' as const, meaning: 'Isolated suspicious markers; verify independently.' },
    { range: '50–74', tier: 'High Risk', variant: 'high' as const, meaning: 'Strong deception or spoofing signals; do not engage.' },
    { range: '75–100', tier: 'Very High Risk', variant: 'critical' as const, meaning: 'Severe extortion, digital arrest, or credential theft markers.' },
  ];

  return (
    <div className="space-y-12 max-w-5xl mx-auto">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xs bg-surface-container border border-outline-variant text-mono-md font-mono uppercase tracking-[0.14em] text-primary">
          <FileText className="h-3.5 w-3.5 text-primary" />
          <span>Transparency &amp; Methodology</span>
        </div>
        <h1 className="font-sans text-[28px] leading-[33px] tracking-[-0.8px] sm:text-headline-lg font-medium text-text-primary">
          About CyberShield Architecture &amp; Privacy
        </h1>
        <p className="text-body-md text-on-surface-variant leading-relaxed">
          Transparent scoring, local privacy, and controlled URL inspection.
        </p>
      </div>

      {/* Section 1: Transparent Mathematical Scoring Model */}
      <Card className="border-outline-variant space-y-4">
        <CardHeader className="pb-3 border-none">
          <div className="flex items-center gap-2">
            <Calculator className="h-5 w-5 text-primary" />
            <CardTitle>Deterministic Risk Scoring Model</CardTitle>
          </div>
          <p className="text-body-sm text-on-surface-variant">
            Every risk rating uses a transparent, reproducible formula instead of opaque AI scores.
          </p>
        </CardHeader>

        <CardContent className="space-y-4 pt-0 text-body-md text-on-surface leading-relaxed">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-none p-4 font-mono text-sm sm:text-base text-primary">
            S = min(100, max(0, round(( &Sigma; w_i ) &times; C_context )))
          </div>

          <ul className="list-disc pl-5 space-y-1.5 text-sm text-on-surface-variant">
            <li><strong className="text-on-surface">w_i:</strong> Static calibrated weight (5 to 40) per deduplicated rule.</li>
            <li><strong className="text-on-surface">C_context:</strong> Contextual multiplier (0.4 advisory, 1.0 baseline, 1.15 compounding).</li>
            <li><strong className="text-on-surface">Deduplication:</strong> Repeated keywords or overlapping spans never double-count.</li>
          </ul>

          {/* Classification Tiers Table */}
          <div className="pt-2">
            <span className="font-mono font-semibold text-label-md text-primary uppercase tracking-wider block mb-2">
              Qualitative Risk Classification Tiers
            </span>
            <div className="border border-outline-variant rounded-none overflow-x-auto touch-pan-x bg-surface-container-low">
              <table className="w-full min-w-[500px] text-left text-sm">
                <thead className="bg-surface-container-lowest border-b border-outline-variant font-mono font-semibold text-on-surface">
                  <tr>
                    <th className="p-3">Score Range</th>
                    <th className="p-3">Classification</th>
                    <th className="p-3">Operational Meaning</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/60">
                  {scoringTiers.map((t, idx) => (
                    <tr key={idx} className="hover:bg-surface-container-high/40 transition-colors">
                      <td className="p-3 font-mono font-medium text-text-primary tabular-nums">{t.range}</td>
                      <td className="p-3">
                        <Badge variant={t.variant} size="md">
                          {t.tier}
                        </Badge>
                      </td>
                      <td className="p-3 text-on-surface-variant">{t.meaning}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Section 2: Interactive Zero-Retention Privacy Manifesto */}
      <Card className="border-outline-variant space-y-5">
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <Lock className="h-5 w-5 text-emerald-tessel shrink-0" />
              <CardTitle>Zero-Retention Privacy Manifesto</CardTitle>
            </div>
            <Badge variant="low" size="sm">CLIENT-SIDE FIRST</Badge>
          </div>
          <p className="text-body-sm text-on-surface-variant">
            Select a privacy guarantee below to inspect how CyberShield protects your data.
          </p>
        </CardHeader>

        <CardContent className="space-y-4 pt-0">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {PRIVACY_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              const isSelected = pillar.id === activePrivacyId;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  onClick={() => setActivePrivacyId(pillar.id)}
                  aria-pressed={isSelected}
                  className={`group text-left p-4 rounded-none border card-hover space-y-2 ${
                    isSelected
                      ? 'bg-surface-container-low border-vermilion shadow-hover-glow'
                      : 'bg-surface-container-lowest border-outline-variant'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                      {pillar.step}
                    </span>
                    <Icon
                      className={`h-4 w-4 transition-colors duration-[180ms] ease-tessel ${
                        isSelected ? 'text-primary' : 'text-on-surface-variant group-hover:text-primary'
                      }`}
                    />
                  </div>
                  <div className="font-sans font-medium text-title-sm text-text-primary">
                    {pillar.title}
                  </div>
                </button>
              );
            })}
          </div>

          <div
            key={activePrivacy.id}
            className="p-5 rounded-none bg-surface-container-low border border-outline-variant space-y-3 animate-stage-in"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-tessel shrink-0" />
                <span className="font-sans font-medium text-title-md text-text-primary">
                  {activePrivacy.title}
                </span>
              </div>
              <span className="code-chip text-3xs">{activePrivacy.badge}</span>
            </div>
            <p className="text-body-md text-on-surface leading-relaxed">{activePrivacy.summary}</p>
            <p className="text-body-sm text-on-surface-variant leading-relaxed border-t border-outline-variant pt-2.5">
              {activePrivacy.guarantee}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Section 3: Interactive Engineering & Detection Limitations */}
      <Card className="border-outline-variant space-y-5">
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="h-5 w-5 text-primary shrink-0" />
              <CardTitle>Engineering &amp; Detection Limitations</CardTitle>
            </div>
            <Badge variant="moderate" size="sm">SYSTEM BOUNDARIES</Badge>
          </div>
          <p className="text-body-sm text-on-surface-variant">
            Select a module boundary to review what CyberShield checks and where its limits are.
          </p>
        </CardHeader>

        <CardContent className="space-y-4 pt-0">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {LIMITATIONS.map((item) => {
              const Icon = item.icon;
              const isSelected = item.id === activeLimitationId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveLimitationId(item.id)}
                  aria-pressed={isSelected}
                  className={`group text-left p-4 rounded-none border card-hover space-y-2 ${
                    isSelected
                      ? 'bg-surface-container-low border-vermilion shadow-hover-glow'
                      : 'bg-surface-container-lowest border-outline-variant'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                      {item.step}
                    </span>
                    <Icon
                      className={`h-4 w-4 transition-colors duration-[180ms] ease-tessel ${
                        isSelected ? 'text-primary' : 'text-on-surface-variant group-hover:text-primary'
                      }`}
                    />
                  </div>
                  <div className="font-sans font-medium text-title-sm text-text-primary">
                    {item.title}
                  </div>
                </button>
              );
            })}
          </div>

          <div
            key={activeLimitation.id}
            className="grid grid-cols-1 sm:grid-cols-2 gap-3 animate-stage-in"
          >
            <div className="p-4 rounded-none bg-mint/45 dark:bg-surface-container-low border border-outline-variant card-hover space-y-1.5">
              <span className="font-mono text-mono-sm uppercase tracking-[0.12em] text-mint-ink block">
                What It Does
              </span>
              <p className="text-body-sm text-on-surface leading-relaxed">
                {activeLimitation.whatItDoes}
              </p>
            </div>

            <div className="p-4 rounded-none bg-peach/45 dark:bg-surface-container-high border border-outline-variant card-hover space-y-1.5">
              <span className="font-mono text-mono-sm uppercase tracking-[0.12em] text-primary block">
                System Boundary ({activeLimitation.scopeTag})
              </span>
              <p className="text-body-sm text-on-surface leading-relaxed">
                {activeLimitation.boundary}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
