import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAnalysis } from '../context/AnalysisContext';
import { ActionableChecklist } from '../components/ActionableChecklist';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import {
  ArrowLeft,
  ShieldAlert,
  RotateCcw,
  Printer,
  FileText,
  LifeBuoy,
  FileCheck2,
} from 'lucide-react';

export const IncidentChecklistPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentResult, clearAnalysis } = useAnalysis();

  if (!currentResult) {
    return (
      <div className="max-w-2xl mx-auto py-12 px-4 text-center space-y-5">
        <div className="h-14 w-14 rounded-full bg-surface-1 border border-hairline flex items-center justify-center mx-auto">
          <ShieldAlert className="h-7 w-7 text-ink-muted" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl sm:text-2xl font-bold text-ink-primary">
            No Active Incident Checklist
          </h2>
          <p className="text-xs sm:text-sm text-ink-muted max-w-md mx-auto leading-relaxed">
            The Incident Response Checklist is dynamically generated during threat analysis based on detected patterns, spoofed domains, and coercion tactics.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link to="/app/analyze">
            <Button variant="primary">
              <ArrowLeft className="h-4 w-4" />
              Analyze a Threat
            </Button>
          </Link>
          <Link to="/app/incident-response">
            <Button variant="outline">
              <LifeBuoy className="h-4 w-4" />
              General Incident Wizard
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const tierBadgeMap = {
    low: 'low' as const,
    moderate: 'moderate' as const,
    high: 'high' as const,
    very_high: 'critical' as const,
  };

  const handlePrint = () => {
    window.print();
  };

  const handleAnalyzeAnother = () => {
    clearAnalysis();
    navigate('/app/analyze');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Top Header / Breadcrumb Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-hairline print:hidden">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Link
              to="/app/analyze/results"
              className="inline-flex items-center gap-1 text-xs text-ink-muted hover:text-ink-primary transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Assessment</span>
            </Link>
            <span className="text-ink-faint">•</span>
            <span className="code-chip text-3xs font-mono">
              {currentResult.reportId || 'CS-LOCAL'}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-ink-primary tracking-tight">
            Incident Response Checklist
          </h1>
          <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
            Targeted containment protocols, official banking escalation channels, and evidence retention guidelines.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={handlePrint}
            className="shrink-0"
            title="Print or export as PDF"
          >
            <Printer className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Print Checklist</span>
          </Button>

          <Link to="/app/analyze/results">
            <Button variant="outline" size="sm" className="shrink-0">
              <FileText className="h-3.5 w-3.5" />
              <span>View Report</span>
            </Button>
          </Link>

          <Button
            variant="outline"
            size="sm"
            onClick={handleAnalyzeAnother}
            className="shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">New Triage</span>
          </Button>
        </div>
      </div>

      {/* Incident Context Banner */}
      <div className="border border-hairline rounded-lg p-5 sm:p-6 bg-surface-1/30 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Badge variant={tierBadgeMap[currentResult.tier]} size="sm">
              {currentResult.tier.toUpperCase().replace('_', ' ')} SEVERITY ({currentResult.score}/100)
            </Badge>
            <span className="text-xs text-ink-secondary">
              Category: <strong className="text-ink-primary">{currentResult.primaryCategory.toUpperCase()}</strong>
            </span>
          </div>
          <span className="text-2xs text-ink-muted">
            Triage Timestamp: {currentResult.analyzedAt} IST
          </span>
        </div>
        <p className="text-sm sm:text-base font-semibold text-ink-primary leading-snug">
          {currentResult.headline}
        </p>
      </div>

      {/* Main Checklist Component */}
      <ActionableChecklist result={currentResult} />

      {/* Supplementary Evidence Preservation Protocol */}
      <div className="border border-outline-variant rounded-xl bg-surface-container p-6 sm:p-7 space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded bg-surface-container-low border border-outline-variant flex items-center justify-center shrink-0">
            <FileCheck2 className="h-4 w-4 text-primary-container" />
          </div>
          <div>
            <h3 className="font-mono font-bold text-base text-text-primary">
              Evidence Preservation &amp; Logging Standards
            </h3>
            <p className="text-body-sm text-on-surface-variant">
              Steps to ensure digital evidence is admissible for law enforcement (Section 65B compliance).
            </p>
          </div>
        </div>

        <ul className="space-y-3 pt-2 text-xs sm:text-sm text-ink-muted">
          <li className="flex items-start gap-2.5 leading-relaxed">
            <span className="text-cobalt font-bold mt-0.5">•</span>
            <span>
              <strong className="text-ink-primary">Uncropped Screenshots:</strong> Capture full device screen shots including the status bar, battery percentage, and clock timestamp.
            </span>
          </li>
          <li className="flex items-start gap-2.5 leading-relaxed">
            <span className="text-cobalt font-bold mt-0.5">•</span>
            <span>
              <strong className="text-ink-primary">Transaction Reference Numbers:</strong> Record 12-digit UPI reference numbers (RRN), IMPS reference IDs, and bank account/VPA identifiers.
            </span>
          </li>
          <li className="flex items-start gap-2.5 leading-relaxed">
            <span className="text-cobalt font-bold mt-0.5">•</span>
            <span>
              <strong className="text-ink-primary">Communication Headers:</strong> Export full email MIME headers or WhatsApp contact cards before blocking or reporting the sender.
            </span>
          </li>
          <li className="flex items-start gap-2.5 leading-relaxed">
            <span className="text-cobalt font-bold mt-0.5">•</span>
            <span>
              <strong className="text-ink-primary">Do Not Alter or Delete Threads:</strong> Retain the fraudulent SMS, audio voicemails, or chat logs on your device storage without modification.
            </span>
          </li>
        </ul>
      </div>

      {/* Deep-Dive Incident Response Link */}
      <div className="border border-hairline rounded-lg p-5 sm:p-6 bg-surface-1/40 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <h4 className="font-bold text-sm sm:text-base text-ink-primary">
            Need a Structured Investigation Tree?
          </h4>
          <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
            Walk through our interactive step-by-step incident response decision tree for personalized FIR complaint drafts and bank escalation forms.
          </p>
        </div>
        <Link to="/app/incident-response" className="shrink-0">
          <Button variant="outline" size="sm" className="gap-2 w-full sm:w-auto">
            <LifeBuoy className="h-4 w-4" />
            <span>Open Incident Wizard</span>
          </Button>
        </Link>
      </div>
    </div>
  );
};
