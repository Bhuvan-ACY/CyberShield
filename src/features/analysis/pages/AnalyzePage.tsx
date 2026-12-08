import React from 'react';
import { AnalysisForm } from '../components/AnalysisForm';
import { Shield, Eye, Lock, AlertTriangle } from 'lucide-react';

export const AnalyzePage: React.FC = () => {
  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container border border-outline-variant text-label-md font-mono text-primary">
          <Shield className="h-3.5 w-3.5 text-primary-container" />
          <span>Explainable Threat Triage Engine</span>
        </div>
        <h1 className="font-mono text-headline-lg sm:text-4xl font-bold tracking-tight text-text-primary">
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
        <div className="p-5 rounded-lg border border-outline-variant bg-surface-container card-hover space-y-2">
          <div className="flex items-center gap-2 text-primary font-mono font-semibold text-label-md uppercase tracking-wider">
            <Lock className="h-4 w-4 text-primary-container" />
            Zero-Knowledge Privacy
          </div>
          <p className="text-body-sm text-on-surface-variant leading-relaxed">
            Analyzed locally in your browser. Nothing is stored or sent to any server.
          </p>
        </div>

        <div className="p-5 rounded-lg border border-outline-variant bg-surface-container card-hover space-y-2">
          <div className="flex items-center gap-2 text-primary font-mono font-semibold text-label-md uppercase tracking-wider">
            <AlertTriangle className="h-4 w-4 text-tertiary-container" />
            Digital Arrest Protection
          </div>
          <p className="text-body-sm text-on-surface-variant leading-relaxed">
            Flags fake CBI, Police, and Customs video-call extortion patterns.
          </p>
        </div>

        <div className="p-5 rounded-lg border border-outline-variant bg-surface-container card-hover space-y-2">
          <div className="flex items-center gap-2 text-primary font-mono font-semibold text-label-md uppercase tracking-wider">
            <Eye className="h-4 w-4 text-primary-container" />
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
