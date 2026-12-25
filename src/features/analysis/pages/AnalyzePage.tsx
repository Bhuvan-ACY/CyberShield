import React from 'react';
import { AnalysisForm } from '../components/AnalysisForm';
import { Shield, Eye, Lock, AlertTriangle } from 'lucide-react';

export const AnalyzePage: React.FC = () => {
  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xs bg-surface-container border border-outline-variant text-mono-md font-mono uppercase tracking-[0.14em] text-primary">
          <Shield className="h-3.5 w-3.5 text-primary shrink-0" />
          <span>Explainable Threat Triage Engine</span>
        </div>
        <h1 className="font-sans text-[26px] leading-[31px] tracking-[-0.78px] sm:text-headline-lg font-medium text-text-primary">
          Analyze Suspicious Communications
        </h1>
        <p className="text-body-md text-on-surface-variant leading-relaxed">
          Check suspicious messages, emails, URLs, QR codes, and app permissions.
        </p>
      </div>

      {/* Main Analysis Form */}
      <AnalysisForm />

      {/* Educational Advisory Highlights Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-5xl mx-auto pt-4">
        <div className="p-5 rounded-none border border-outline-variant bg-surface-container card-hover space-y-2">
          <div className="flex items-center gap-2 text-primary font-mono font-medium text-mono-md uppercase tracking-[0.14em]">
            <Lock className="h-4 w-4 text-primary shrink-0" />
            Zero-Knowledge Privacy
          </div>
          <p className="text-body-sm text-on-surface-variant leading-relaxed">
            Analyzed locally in your browser. Nothing is stored or sent to any server.
          </p>
        </div>

        <div className="p-5 rounded-none border border-outline-variant bg-surface-container card-hover space-y-2">
          <div className="flex items-center gap-2 text-primary font-mono font-medium text-mono-md uppercase tracking-[0.14em]">
            <AlertTriangle className="h-4 w-4 text-primary shrink-0" />
            Digital Arrest Protection
          </div>
          <p className="text-body-sm text-on-surface-variant leading-relaxed">
            Flags fake CBI, Police, and Customs video-call extortion patterns.
          </p>
        </div>

        <div className="p-5 rounded-none border border-outline-variant bg-surface-container card-hover space-y-2">
          <div className="flex items-center gap-2 text-primary font-mono font-medium text-mono-md uppercase tracking-[0.14em]">
            <Eye className="h-4 w-4 text-primary shrink-0" />
            Two-Layer URL Security
          </div>
          <p className="text-body-sm text-on-surface-variant leading-relaxed">
            Passive URL checks run offline; optional HTML inspection never runs scripts.
          </p>
        </div>
      </div>
    </div>
  );
};
