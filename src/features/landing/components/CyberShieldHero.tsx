import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, ArrowRight, Lock, Zap, ShieldCheck, Globe, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export const CyberShieldHero: React.FC = () => {
  return (
    <section
      id="hero"
      className="pt-10 pb-14 sm:pt-space-xl sm:pb-20 px-4 sm:px-gutter max-w-7xl mx-auto flex flex-col items-center text-center"
    >
      {/* Top Eyebrow Pill Badge (.stitch/DESIGNSYSTEM.md §6.1) */}
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container border border-outline-variant text-[11px] sm:text-label-md font-mono text-primary mb-space-md max-w-full">
        <Shield className="h-3.5 w-3.5 text-primary-container shrink-0" />
        <span className="truncate">Designed for Intelligent Cyber Threat Detection</span>
      </div>

      {/* Display Headline */}
      <h1 className="font-mono font-bold text-2xl sm:text-4xl lg:text-5xl tracking-tight text-text-primary max-w-4xl mb-space-md leading-tight break-words">
        See Threats. Understand Risks. Stay Protected.
      </h1>

      {/* Lead Context Copy */}
      <p className="text-body-md sm:text-body-lg text-on-surface-variant max-w-3xl mb-8 sm:mb-space-xl leading-relaxed">
        Examine suspicious messages, fraudulent links, and digital-arrest scams with explainable scoring.
      </p>

      {/* Primary & Secondary Action Buttons */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-space-md mb-10 sm:mb-14 w-full sm:w-auto">
        <Link to="/app/analyze" className="w-full sm:w-auto">
          <Button variant="primary" size="lg" className="w-full sm:w-auto px-6 py-3 gap-2">
            <span>ANALYZE A THREAT</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>

        <a href="#visible-threat" className="w-full sm:w-auto">
          <Button variant="outline" size="lg" className="w-full sm:w-auto px-6 py-3">
            EXPLORE PLATFORM
          </Button>
        </a>
      </div>

      {/* Framed Operational Wireframe Panel (.stitch/DESIGN.md §7.1 & §16) */}
      <div className="w-full max-w-5xl bg-surface-elevated border border-outline-variant rounded-xl overflow-hidden text-left">
        {/* Panel Header Bar */}
        <div className="px-5 py-3 bg-surface-container-lowest border-b border-outline-variant flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-mono text-label-md text-on-surface-variant">
            <span className="w-2.5 h-2.5 bg-primary-container rounded-[2px] inline-block shrink-0" />
            <span className="text-primary font-semibold">CYBERSHIELD // TRIAGE CORE</span>
          </div>
          <div className="flex flex-wrap items-center gap-3 font-mono text-label-sm text-on-surface-variant uppercase tracking-wider">
            <span>ZERO-RETENTION MEMORY SESSION</span>
            <span className="hidden sm:inline text-outline">•</span>
            <span className="hidden sm:inline text-primary">HELPLINE 1930 ALIGNED</span>
          </div>
        </div>

        {/* Inside Panel Grid */}
        <div className="p-4 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left Context Card */}
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 text-label-md font-mono text-primary uppercase tracking-wider">
              <Zap className="h-3.5 w-3.5 text-primary-container shrink-0" />
              <span>Deterministic Threat Triage</span>
            </div>
            <h2 className="font-mono text-headline-sm sm:text-headline-md font-semibold text-text-primary leading-snug">
              Every verdict surfaces its underlying forensic signal
            </h2>
            <p className="text-body-md text-on-surface-variant leading-relaxed">
              Evaluate SMS, URLs, QR codes, and app permissions offline, with optional HTML inspection.
            </p>

            <div className="flex flex-wrap gap-3 pt-1 text-xs font-mono text-on-surface-variant">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-surface-container-low border border-outline-variant text-primary">
                <CheckCircle2 className="h-3.5 w-3.5 text-primary-container" />
                Rule-Based Verification
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-surface-container-low border border-outline-variant text-primary">
                <Globe className="h-3.5 w-3.5 text-primary-container" />
                Homoglyph Deobfuscation
              </span>
            </div>
          </div>

          {/* Right Metric Cards */}
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
            <div className="p-4 sm:p-5 rounded-lg bg-surface-container border border-outline-variant card-hover space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-headline-lg font-bold text-text-primary">100%</span>
                <div className="w-9 h-9 rounded bg-surface-container-low border border-outline-variant flex items-center justify-center text-primary-container">
                  <Lock className="h-4 w-4" />
                </div>
              </div>
              <span className="block font-mono text-label-md uppercase text-primary">
                Client-Side In-Memory
              </span>
              <p className="text-body-sm text-on-surface-variant">
                Zero database storage for submitted messages, links, or QR images
              </p>
            </div>

            <div className="p-4 sm:p-5 rounded-lg bg-surface-container border border-outline-variant card-hover space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-headline-lg font-bold text-text-primary">0–100</span>
                <div className="w-9 h-9 rounded bg-surface-container-low border border-outline-variant flex items-center justify-center text-primary-container">
                  <ShieldCheck className="h-4 w-4" />
                </div>
              </div>
              <span className="block font-mono text-label-md uppercase text-primary">
                Explainable Score
              </span>
              <p className="text-body-sm text-on-surface-variant">
                Reproducible rule weights with context multipliers and span deduplication
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
