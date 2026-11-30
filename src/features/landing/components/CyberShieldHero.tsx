import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, ArrowRight, ChevronDown, Lock, Zap, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export const CyberShieldHero: React.FC = () => {
  return (
    <section
      id="hero"
      className="relative min-h-[92vh] flex flex-col justify-between pt-10 pb-12 sm:pt-16 sm:pb-16 lg:pt-20 lg:pb-20 overflow-hidden"
    >
      {/* Upper Content Grid (2 Columns: Brand Message Left + Description & Metrics Right) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-10">
        {/* Top Tagline Badge */}
        <div className="inline-flex items-center gap-2 px-3 sm:px-3.5 py-1.5 rounded-full bg-neutral-900/90 border border-neutral-700/80 text-xs font-semibold text-neutral-300 mb-6 sm:mb-8 shadow-none max-w-full">
          <Shield className="h-3.5 w-3.5 text-neutral-300 shrink-0" />
          <span className="font-mono tracking-wider text-[10px] sm:text-[11px] uppercase truncate">
            Designed for Intelligent Cyber Threat Detection
          </span>
        </div>

        {/* 2-Column Responsive Composition */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-12 items-start">
          {/* Left Column: Oversized Typography & Brand Identity */}
          <div className="lg:col-span-7 space-y-5 sm:space-y-6">
            <div className="flex items-center gap-3 sm:gap-4 flex-wrap">
              <div className="h-12 w-12 sm:h-16 sm:w-16 rounded-2xl bg-neutral-900 border border-neutral-700/80 flex items-center justify-center text-white shadow-halo shrink-0">
                <Shield className="h-7 w-7 sm:h-9 sm:w-9 text-white" />
              </div>
              <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-tight text-white uppercase font-sans break-words">
                CyberShield
              </h1>
            </div>

            <h2 className="text-xl sm:text-3xl lg:text-4xl font-extrabold text-neutral-100 tracking-tight leading-tight break-words">
              See Threats. Understand Risks. Stay Protected.
            </h2>

            <p className="text-xs sm:text-base text-neutral-400 max-w-xl leading-relaxed">
              An intelligent cybersecurity awareness and threat-assessment platform designed to help users recognize suspicious digital activity and make informed security decisions.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 pt-2 sm:pt-4">
              <Link to="/app/analyze" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  className="w-full sm:w-auto bg-white hover:bg-neutral-200 text-black font-bold px-7 py-3 text-sm sm:text-base rounded-xl shadow-md transition-all duration-300 gap-2 border-0 justify-center"
                >
                  <span>ANALYZE A THREAT</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>

              <a href="#visible-threat" className="w-full sm:w-auto">
                <Button
                  variant="outline"
                  size="lg"
                  className="w-full sm:w-auto border-neutral-700 bg-neutral-900/60 hover:bg-neutral-800 text-neutral-300 font-semibold px-6 py-3 text-sm sm:text-base rounded-xl gap-2 justify-center"
                >
                  <span>EXPLORE PLATFORM</span>
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </a>
            </div>
          </div>

          {/* Right Column: Explanatory Context & Verifiable Information Metrics */}
          <div className="lg:col-span-5 space-y-4 sm:space-y-6 lg:pt-2 w-full max-w-full">
            <div className="p-4 sm:p-5 rounded-2xl bg-neutral-950/80 border border-neutral-800/90 hover:border-neutral-700/80 transition-all duration-300 space-y-2.5 sm:space-y-3 shadow-xl overflow-hidden">
              <div className="flex items-center gap-2 text-2xs sm:text-xs font-mono text-neutral-300 uppercase tracking-wider flex-wrap">
                <Zap className="h-3.5 w-3.5 text-neutral-400 shrink-0" />
                <span className="break-words">Deterministic Threat Triage</span>
              </div>
              <p className="text-xs sm:text-[13px] text-neutral-400 leading-relaxed sm:leading-[1.65] tracking-normal break-words">
                Evaluate suspicious messages, fraudulent links, digital-arrest scams, and untrusted mobile apps with instant, explainable threat scoring and actionable defense guidance.
              </p>
            </div>

            {/* Information Metrics Cards (Grounded in PRD / Engine architecture) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div className="group p-4 sm:p-5 rounded-xl bg-neutral-950/80 border border-neutral-800/90 hover:border-neutral-700 hover:bg-neutral-900/70 hover:-translate-y-0.5 transition-all duration-300 space-y-1.5 overflow-hidden">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-2xl sm:text-3xl font-extrabold text-white group-hover:text-white transition-colors">
                    100%
                  </span>
                  <Lock className="h-4 w-4 text-neutral-500 group-hover:text-neutral-400 transition-colors shrink-0" />
                </div>
                <span className="block text-2xs font-mono uppercase tracking-wider text-neutral-400 group-hover:text-neutral-300 transition-colors font-bold break-words">
                  Client-Side In-Memory
                </span>
                <p className="text-3xs text-neutral-500 group-hover:text-neutral-400 transition-colors leading-tight break-words">
                  Zero persistence privacy model
                </p>
              </div>

              <div className="group p-4 sm:p-5 rounded-xl bg-neutral-950/80 border border-neutral-800/90 hover:border-neutral-700 hover:bg-neutral-900/70 hover:-translate-y-0.5 transition-all duration-300 space-y-1.5 overflow-hidden">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-2xl sm:text-3xl font-extrabold text-white group-hover:text-white transition-colors">
                    0–100
                  </span>
                  <ShieldCheck className="h-4 w-4 text-neutral-500 group-hover:text-neutral-400 transition-colors shrink-0" />
                </div>
                <span className="block text-2xs font-mono uppercase tracking-wider text-neutral-400 group-hover:text-neutral-300 transition-colors font-bold break-words">
                  Explainable Score
                </span>
                <p className="text-3xs text-neutral-500 group-hover:text-neutral-400 transition-colors leading-tight break-words">
                  Deterministic mathematical tiers
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lower Hero Transition: Horizon Curved Ambient Arc & Security Identity Tags */}
      <div className="relative z-10 mt-10 sm:mt-14 pt-6 sm:pt-8 border-t border-neutral-800/80 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        {/* Subtle Horizontal Identity Labels inspired by reference */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs font-mono text-neutral-400">
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-neutral-300 text-2xs sm:text-xs">ACTIVE CLIENT HEURISTICS ENGINE</span>
          </div>
          <div className="hidden lg:flex items-center gap-6 xl:gap-8 text-3xs tracking-widest uppercase text-neutral-400">
            <span>RULE-BASED VERIFICATION</span>
            <span>•</span>
            <span>HOMOGLYPH DEOBFUSCATION</span>
            <span>•</span>
            <span>NATIONAL 1930 HELPLINE READY</span>
          </div>
          <a
            href="#visible-threat"
            className="flex items-center gap-1.5 text-neutral-300 hover:text-white transition-colors text-2xs font-semibold"
          >
            <span>SCROLL TO EXPLORE</span>
            <ChevronDown className="h-3.5 w-3.5 animate-bounce text-neutral-400" />
          </a>
        </div>
      </div>
    </section>
  );
};
