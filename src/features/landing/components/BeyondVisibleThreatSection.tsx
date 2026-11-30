import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Globe,
  MessageSquareWarning,
  Smartphone,
  CheckCircle2,
  ChevronRight,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';

export const BeyondVisibleThreatSection: React.FC = () => {
  const [activeInspector, setActiveInspector] = useState<'message' | 'url' | 'app'>('message');

  return (
    <section
      id="visible-threat"
      className="relative py-24 sm:py-32 border-t border-neutral-800/80 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Section Header */}
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-900 border border-neutral-700/70 text-neutral-300 font-mono text-xs uppercase tracking-wider">
            <span>SECTION 02 — THREAT FORENSICS</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight uppercase">
            Beyond the Visible Threat
          </h2>

          <p className="text-sm sm:text-base text-neutral-400 leading-relaxed">
            Not every cyber threat looks dangerous. Fraudulent messages, deceptive links, impersonation attempts, and malicious applications can appear legitimate. CyberShield helps users examine suspicious digital content and understand the indicators behind potential threats.
          </p>
        </div>

        {/* Interactive Threat Inspection Visualizer */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Vector Selector Tabs (Left Col) */}
          <div className="lg:col-span-4 space-y-3">
            <span className="text-2xs uppercase tracking-wider text-neutral-400 font-mono font-bold block mb-2">
              Select Threat Surface:
            </span>

            <button
              type="button"
              onClick={() => setActiveInspector('message')}
              className={`group relative w-full text-left p-4 rounded-xl border transition-all duration-300 ease-out flex items-center justify-between gap-3.5 overflow-hidden ${
                activeInspector === 'message'
                  ? 'bg-neutral-900 border-neutral-500 shadow-xl shadow-black/40 text-white translate-x-1 sm:translate-x-1.5'
                  : 'bg-neutral-950/70 border-neutral-800/90 text-neutral-400 hover:bg-neutral-900/80 hover:border-neutral-600 hover:text-neutral-200 hover:shadow-xl hover:shadow-black/40 hover:translate-x-1 sm:hover:translate-x-1.5 hover:-translate-y-0.5'
              }`}
            >
              {/* Left Accent Indicator */}
              <div
                className={`absolute left-0 top-3 bottom-3 w-1 rounded-r-full transition-all duration-300 ${
                  activeInspector === 'message'
                    ? 'bg-white opacity-100 shadow-[0_0_8px_rgba(255,255,255,0.6)]'
                    : 'bg-neutral-400 opacity-0 group-hover:opacity-100'
                }`}
              />

              {/* Top ambient shine on hover */}
              <div className="absolute top-0 left-4 right-4 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent group-hover:via-white/30 transition-all duration-300" />

              <div className="flex items-start gap-3.5 pl-1.5">
                <div
                  className={`p-2.5 rounded-lg border transition-all duration-300 shrink-0 ${
                    activeInspector === 'message'
                      ? 'bg-neutral-800 border-neutral-600 text-white shadow-sm'
                      : 'bg-neutral-900/90 border-neutral-800 text-neutral-400 group-hover:bg-neutral-800 group-hover:border-neutral-700 group-hover:text-white group-hover:scale-105'
                  }`}
                >
                  <MessageSquareWarning className="h-4 w-4" />
                </div>
                <div className="space-y-1">
                  <div
                    className={`font-bold text-sm transition-colors duration-200 ${
                      activeInspector === 'message'
                        ? 'text-white'
                        : 'text-neutral-200 group-hover:text-white'
                    }`}
                  >
                    Social Engineering & SMS
                  </div>
                  <div
                    className={`text-xs transition-colors duration-200 leading-snug ${
                      activeInspector === 'message'
                        ? 'text-neutral-300'
                        : 'text-neutral-400 group-hover:text-neutral-300'
                    }`}
                  >
                    Impersonation, coercive urgency, OTP harvest prompts
                  </div>
                </div>
              </div>

              <ChevronRight
                className={`h-4 w-4 shrink-0 transition-all duration-200 mr-0.5 ${
                  activeInspector === 'message'
                    ? 'text-white opacity-100 translate-x-0'
                    : 'text-neutral-500 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 group-hover:text-neutral-300'
                }`}
              />
            </button>

            <button
              type="button"
              onClick={() => setActiveInspector('url')}
              className={`group relative w-full text-left p-4 rounded-xl border transition-all duration-300 ease-out flex items-center justify-between gap-3.5 overflow-hidden ${
                activeInspector === 'url'
                  ? 'bg-neutral-900 border-neutral-500 shadow-xl shadow-black/40 text-white translate-x-1 sm:translate-x-1.5'
                  : 'bg-neutral-950/70 border-neutral-800/90 text-neutral-400 hover:bg-neutral-900/80 hover:border-neutral-600 hover:text-neutral-200 hover:shadow-xl hover:shadow-black/40 hover:translate-x-1 sm:hover:translate-x-1.5 hover:-translate-y-0.5'
              }`}
            >
              {/* Left Accent Indicator */}
              <div
                className={`absolute left-0 top-3 bottom-3 w-1 rounded-r-full transition-all duration-300 ${
                  activeInspector === 'url'
                    ? 'bg-white opacity-100 shadow-[0_0_8px_rgba(255,255,255,0.6)]'
                    : 'bg-neutral-400 opacity-0 group-hover:opacity-100'
                }`}
              />

              {/* Top ambient shine on hover */}
              <div className="absolute top-0 left-4 right-4 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent group-hover:via-white/30 transition-all duration-300" />

              <div className="flex items-start gap-3.5 pl-1.5">
                <div
                  className={`p-2.5 rounded-lg border transition-all duration-300 shrink-0 ${
                    activeInspector === 'url'
                      ? 'bg-neutral-800 border-neutral-600 text-white shadow-sm'
                      : 'bg-neutral-900/90 border-neutral-800 text-neutral-400 group-hover:bg-neutral-800 group-hover:border-neutral-700 group-hover:text-white group-hover:scale-105'
                  }`}
                >
                  <Globe className="h-4 w-4" />
                </div>
                <div className="space-y-1">
                  <div
                    className={`font-bold text-sm transition-colors duration-200 ${
                      activeInspector === 'url'
                        ? 'text-white'
                        : 'text-neutral-200 group-hover:text-white'
                    }`}
                  >
                    Deceptive Lookalike URLs
                  </div>
                  <div
                    className={`text-xs transition-colors duration-200 leading-snug ${
                      activeInspector === 'url'
                        ? 'text-neutral-300'
                        : 'text-neutral-400 group-hover:text-neutral-300'
                    }`}
                  >
                    Homoglyphs, raw IP hostnames, '@' authentication syntax
                  </div>
                </div>
              </div>

              <ChevronRight
                className={`h-4 w-4 shrink-0 transition-all duration-200 mr-0.5 ${
                  activeInspector === 'url'
                    ? 'text-white opacity-100 translate-x-0'
                    : 'text-neutral-500 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 group-hover:text-neutral-300'
                }`}
              />
            </button>

            <button
              type="button"
              onClick={() => setActiveInspector('app')}
              className={`group relative w-full text-left p-4 rounded-xl border transition-all duration-300 ease-out flex items-center justify-between gap-3.5 overflow-hidden ${
                activeInspector === 'app'
                  ? 'bg-neutral-900 border-neutral-500 shadow-xl shadow-black/40 text-white translate-x-1 sm:translate-x-1.5'
                  : 'bg-neutral-950/70 border-neutral-800/90 text-neutral-400 hover:bg-neutral-900/80 hover:border-neutral-600 hover:text-neutral-200 hover:shadow-xl hover:shadow-black/40 hover:translate-x-1 sm:hover:translate-x-1.5 hover:-translate-y-0.5'
              }`}
            >
              {/* Left Accent Indicator */}
              <div
                className={`absolute left-0 top-3 bottom-3 w-1 rounded-r-full transition-all duration-300 ${
                  activeInspector === 'app'
                    ? 'bg-white opacity-100 shadow-[0_0_8px_rgba(255,255,255,0.6)]'
                    : 'bg-neutral-400 opacity-0 group-hover:opacity-100'
                }`}
              />

              {/* Top ambient shine on hover */}
              <div className="absolute top-0 left-4 right-4 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent group-hover:via-white/30 transition-all duration-300" />

              <div className="flex items-start gap-3.5 pl-1.5">
                <div
                  className={`p-2.5 rounded-lg border transition-all duration-300 shrink-0 ${
                    activeInspector === 'app'
                      ? 'bg-neutral-800 border-neutral-600 text-white shadow-sm'
                      : 'bg-neutral-900/90 border-neutral-800 text-neutral-400 group-hover:bg-neutral-800 group-hover:border-neutral-700 group-hover:text-white group-hover:scale-105'
                  }`}
                >
                  <Smartphone className="h-4 w-4" />
                </div>
                <div className="space-y-1">
                  <div
                    className={`font-bold text-sm transition-colors duration-200 ${
                      activeInspector === 'app'
                        ? 'text-white'
                        : 'text-neutral-200 group-hover:text-white'
                    }`}
                  >
                    Malicious APK Sideloading
                  </div>
                  <div
                    className={`text-xs transition-colors duration-200 leading-snug ${
                      activeInspector === 'app'
                        ? 'text-neutral-300'
                        : 'text-neutral-400 group-hover:text-neutral-300'
                    }`}
                  >
                    High-hazard Android permissions & fake publisher tags
                  </div>
                </div>
              </div>

              <ChevronRight
                className={`h-4 w-4 shrink-0 transition-all duration-200 mr-0.5 ${
                  activeInspector === 'app'
                    ? 'text-white opacity-100 translate-x-0'
                    : 'text-neutral-500 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 group-hover:text-neutral-300'
                }`}
              />
            </button>
          </div>

          {/* Interactive Inspection Terminal (Right Col) */}
          <div className="lg:col-span-8">
            <div className="relative rounded-2xl bg-neutral-950/90 border border-neutral-800/90 shadow-2xl overflow-hidden">
              {/* Terminal Titlebar */}
              <div className="px-5 py-3.5 bg-neutral-900/90 border-b border-neutral-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-red-500/80" />
                  <div className="h-3 w-3 rounded-full bg-amber-500/80" />
                  <div className="h-3 w-3 rounded-full bg-emerald-500/80" />
                  <span className="font-mono text-2xs text-neutral-400 ml-2">
                    FORENSIC_TRIAGE_RUNNER // LIVE PARSER
                  </span>
                </div>
                <span className="font-mono text-3xs text-neutral-300 font-bold uppercase tracking-wider">
                  CLIENT-SIDE HEURISTIC PASS
                </span>
              </div>

              {/* Animated Horizontal Neutral Scanning Laser */}
              <div className="relative h-1 w-full bg-neutral-900 overflow-hidden">
                <motion.div
                  className="h-full w-40 bg-gradient-to-r from-transparent via-white/70 to-transparent shadow-[0_0_12px_rgba(255,255,255,0.5)]"
                  animate={{ x: ['-100%', '800%'] }}
                  transition={{ repeat: Infinity, duration: 2.8, ease: 'linear' }}
                />
              </div>

              {/* Terminal Content Body */}
              <div className="p-6 sm:p-8 space-y-6">
                {activeInspector === 'message' && (
                  <div className="space-y-5">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-2xs font-mono uppercase text-neutral-400">
                          Intercepted Inbound SMS:
                        </span>
                        <Badge variant="critical" size="sm">
                          HIGH-RISK PHISHING
                        </Badge>
                      </div>
                      <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800 font-mono text-xs sm:text-sm text-neutral-200 leading-relaxed select-all">
                        "URGENT: SBI Account will be blocked today due to pending KYC verification. Click to update immediately: <span className="text-red-400 underline font-bold">http://sbi-kyc-update.support-login.top/auth</span>"
                      </div>
                    </div>

                    <div className="space-y-3 pt-2">
                      <span className="text-2xs font-mono uppercase tracking-wider text-neutral-400 font-bold block">
                        Isolated Heuristic Markers:
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 hover:border-red-500/40 hover:bg-red-500/15 transition-all duration-200 text-xs space-y-1">
                          <div className="font-bold text-red-400 flex items-center gap-1.5">
                            <AlertTriangle className="h-3.5 w-3.5" />
                            <span>Artificial Urgency Coercion</span>
                          </div>
                          <p className="text-neutral-300 text-2xs leading-relaxed">
                            Matched tokens: "URGENT", "blocked today", "immediately"
                          </p>
                        </div>

                        <div className="p-3 rounded-lg bg-orange-500/10 border border-orange-500/20 hover:border-orange-500/40 hover:bg-orange-500/15 transition-all duration-200 text-xs space-y-1">
                          <div className="font-bold text-orange-400 flex items-center gap-1.5">
                            <Globe className="h-3.5 w-3.5" />
                            <span>High-Risk TLD & Spoofed Subdomain</span>
                          </div>
                          <p className="text-neutral-300 text-2xs leading-relaxed">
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
                      <div className="flex items-center justify-between">
                        <span className="text-2xs font-mono uppercase text-neutral-400">
                          Suspicious Web Address:
                        </span>
                        <Badge variant="critical" size="sm">
                          ANOMALIES DETECTED
                        </Badge>
                      </div>
                      <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800 font-mono text-xs sm:text-sm text-neutral-200 leading-relaxed break-all select-all">
                        https://secure-login.hdfcbank.com<span className="text-amber-400 font-bold">@</span><span className="text-red-400 font-bold">192.168.1.1:9090</span>/netbanking/auth
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono text-xs">
                      <div className="p-2.5 rounded-lg bg-neutral-900 border border-neutral-800 hover:border-neutral-700 hover:bg-neutral-800/80 transition-all duration-200">
                        <span className="block text-3xs text-neutral-500 uppercase">PROTOCOL</span>
                        <span className="font-bold text-neutral-200">HTTPS</span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-neutral-900 border border-neutral-800 hover:border-neutral-700 hover:bg-neutral-800/80 transition-all duration-200">
                        <span className="block text-3xs text-neutral-500 uppercase">PORT</span>
                        <span className="font-bold text-amber-400">9090 (Non-std)</span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-neutral-900 border border-neutral-800 hover:border-neutral-700 hover:bg-neutral-800/80 transition-all duration-200">
                        <span className="block text-3xs text-neutral-500 uppercase">HOST TYPE</span>
                        <span className="font-bold text-red-400">Raw IPv4</span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-neutral-900 border border-neutral-800 hover:border-neutral-700 hover:bg-neutral-800/80 transition-all duration-200">
                        <span className="block text-3xs text-neutral-500 uppercase">SYNTAX ATTACK</span>
                        <span className="font-bold text-red-400">@ Misdirection</span>
                      </div>
                    </div>
                  </div>
                )}

                {activeInspector === 'app' && (
                  <div className="space-y-5">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-2xs font-mono uppercase text-neutral-400">
                          Sideloaded Package Metadata:
                        </span>
                        <Badge variant="high" size="sm">
                          HIGH-HAZARD RISK
                        </Badge>
                      </div>
                      <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800 font-mono text-xs sm:text-sm text-neutral-200 leading-relaxed">
                        Package: <strong className="text-white">com.mumbai.police.digital.warrant.support</strong> <br />
                        Install Source: <span className="text-red-400">Browser Sideload (Unknown Sources)</span>
                      </div>
                    </div>

                    <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 hover:border-red-500/40 hover:bg-red-500/15 transition-all duration-200 text-xs space-y-2">
                      <span className="font-bold text-red-400 block">Dangerous Privileges Requested:</span>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-2xs text-neutral-300 font-mono">
                        <li className="flex items-center gap-1.5">• BIND_ACCESSIBILITY_SERVICE</li>
                        <li className="flex items-center gap-1.5">• READ_SMS & RECEIVE_SMS</li>
                        <li className="flex items-center gap-1.5">• SYSTEM_ALERT_WINDOW (Overlay)</li>
                        <li className="flex items-center gap-1.5">• BIND_NOTIFICATION_LISTENER</li>
                      </ul>
                    </div>
                  </div>
                )}

                {/* Footer Assurance Notice */}
                <div className="pt-2 flex items-center gap-2 text-2xs font-mono text-neutral-400 border-t border-neutral-800/80">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                  <span>
                    CyberShield treats all user input as inert string literals. Never executes payloads or pings external target servers.
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
