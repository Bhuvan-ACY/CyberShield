import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, ArrowRight, Lock, ShieldCheck, Globe, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export const CyberShieldHero: React.FC = () => {
  return (
    <section
      id="hero"
      className="pt-12 pb-16 sm:pt-20 sm:pb-24 px-4 sm:px-gutter max-w-tessel mx-auto flex flex-col items-center text-center"
    >
      {/* Top Eyebrow Telemetry Badge (.stitch/DESIGNSYSTEM.md §4.3) */}
      <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-xs bg-surface-container border border-outline-variant text-xs sm:text-[13px] font-mono font-semibold uppercase tracking-[0.1em] text-on-surface mb-6 max-w-full">
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-tessel shrink-0" />
        <span className="truncate">Designed for Intelligent Cyber Threat Detection</span>
      </div>

      {/* Display Headline (Inter 500, tight negative tracking) */}
      <h1 className="font-sans font-medium text-[28px] leading-[34px] tracking-[-0.9px] sm:text-display-md lg:text-[64px] lg:leading-[72px] lg:tracking-[-2.2px] text-text-primary max-w-4xl mb-6 break-words">
        See Threats. Understand Risks. Stay Protected.
      </h1>

      {/* Lead Context Copy */}
      <p className="text-body-md sm:text-body-lg text-on-surface-variant max-w-2xl mb-8 sm:mb-10 leading-relaxed">
        Check suspicious messages, links, and digital-arrest scams with clear scoring.
      </p>

      {/* Split-Box Primary & Outline Secondary Actions (.stitch/DESIGNSYSTEM.md §4.1) */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-4 mb-12 sm:mb-16 w-full sm:w-auto">
        <Link to="/app/analyze" className="w-full sm:w-auto">
          <Button variant="primary" size="lg" className="w-full sm:w-auto px-0 py-0 gap-0 overflow-hidden">
            <span className="flex-1 sm:flex-initial px-5 sm:px-6 py-3 text-center">ANALYZE A THREAT</span>
            <span className="h-full px-3.5 border-l border-on-primary/25 flex items-center justify-center shrink-0">
              <ArrowRight className="h-4 w-4 transition-transform duration-[180ms] ease-tessel group-hover:translate-x-0.5" />
            </span>
          </Button>
        </Link>

        <a href="#visible-threat" className="w-full sm:w-auto">
          <Button variant="outline" size="lg" className="w-full sm:w-auto px-6">
            EXPLORE PLATFORM
          </Button>
        </a>
      </div>

      {/* Perspective Room Grid + Elevated Hero Triage Queue Card (.stitch/DESIGNSYSTEM.md §2.6 & §10) */}
      <div className="w-full p-4 sm:p-8 border border-outline-variant bg-surface-container-low tessel-room-grid">
        <div className="w-full bg-surface-container border border-outline-variant rounded-none shadow-queue-card overflow-hidden text-left">
          {/* Panel Header Bar */}
          <div className="px-5 py-3.5 bg-surface-container-lowest border-b border-outline-variant flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 font-mono text-mono-lg uppercase tracking-[0.14em] text-on-surface">
              <span className="w-2 h-2 rounded-full bg-emerald-tessel inline-block shrink-0" />
              <span className="font-medium">CYBERSHIELD // TRIAGE CORE</span>
            </div>
            <div className="flex flex-wrap items-center gap-3 font-mono text-xs sm:text-[13px] uppercase tracking-[0.09em] text-on-surface-variant tabular-nums">
              <span className="font-semibold">ZERO-RETENTION · IN-MEMORY</span>
              <span className="hidden sm:inline text-outline">·</span>
              <span className="hidden sm:inline-flex items-center px-3 py-1 rounded-xs bg-mint text-mint-ink border border-mint-ink/35 font-semibold">
                HELPLINE 1930 ALIGNED
              </span>
            </div>
          </div>

          {/* Inside Panel Grid */}
          <div className="p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            {/* Left Context Column */}
            <div className="lg:col-span-7 min-w-0 space-y-4">
              <div className="inline-flex items-center gap-2 text-mono-md font-mono text-primary uppercase tracking-[0.14em]">
                <Shield className="h-3.5 w-3.5 shrink-0" />
                <span>Deterministic Threat Triage</span>
              </div>
              <h2 className="font-sans text-title-lg sm:text-headline-sm font-medium text-text-primary leading-snug tracking-[-0.02em]">
                Every verdict surfaces its underlying forensic signal
              </h2>
              <p className="text-body-md text-on-surface-variant leading-relaxed">
                Analyze SMS, URLs, QR codes, and app permissions offline, with optional HTML inspection.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2 font-mono text-xs sm:text-[13.5px] font-semibold uppercase tracking-[0.08em]">
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xs bg-mint text-mint-ink border border-mint-ink/35 max-w-full">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>Rule-Based Verification</span>
                </span>
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xs bg-surface-container-low border border-outline-variant text-on-surface max-w-full">
                  <Globe className="h-4 w-4 text-primary shrink-0" />
                  <span>Homoglyph Deobfuscation</span>
                </span>
              </div>
            </div>

            {/* Right Stat / Action Cards */}
            <div className="lg:col-span-5 min-w-0 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
              <div className="p-5 rounded-none bg-peach/55 dark:bg-surface-container-high border border-outline-variant card-hover space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-sans text-headline-lg font-medium text-text-primary tabular-nums tracking-[-0.03em]">
                    100%
                  </span>
                  <div className="w-9 h-9 rounded bg-surface-container border border-outline-variant flex items-center justify-center text-primary">
                    <Lock className="h-4 w-4" />
                  </div>
                </div>
                <span className="block font-mono text-mono-md uppercase tracking-[0.14em] text-primary">
                  Client-Side In-Memory
                </span>
                <p className="text-body-sm text-on-surface-variant">
                  No database storage for submitted messages, links, or QR images
                </p>
              </div>

              <div className="p-5 rounded-none bg-surface-container-low border border-outline-variant card-hover space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-sans text-headline-lg font-medium text-text-primary tabular-nums tracking-[-0.03em]">
                    0–100
                  </span>
                  <div className="w-9 h-9 rounded bg-surface-container border border-outline-variant flex items-center justify-center text-primary">
                    <ShieldCheck className="h-4 w-4" />
                  </div>
                </div>
                <span className="block font-mono text-mono-md uppercase tracking-[0.14em] text-primary">
                  Explainable Score
                </span>
                <p className="text-body-sm text-on-surface-variant">
                  Transparent rule weights with span deduplication
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
