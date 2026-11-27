import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAnalysis } from '../context/AnalysisContext';
import { ScoreGauge } from '../components/ScoreGauge';
import { FindingsAccordion } from '../components/FindingsAccordion';
import { FeedbackWidget } from '../components/FeedbackWidget';
import { EvidenceHighlighter } from '../components/EvidenceHighlighter';
import { ScoreBreakdownCard } from '../components/ScoreBreakdownCard';
import { DetailedUrlInspectionCard } from '../components/DetailedUrlInspectionCard';
import { ThreatReportView } from '../components/ThreatReportView';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ArrowLeft, RotateCcw, Info, LayoutDashboard, FileText, ShieldAlert, ArrowRight } from 'lucide-react';

export const ResultsPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentResult, clearAnalysis } = useAnalysis();
  const [activeTab, setActiveTab] = useState<'interactive' | 'report'>('interactive');

  if (!currentResult) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center text-center p-6 space-y-4">
        <div className="h-12 w-12 rounded-full bg-surface-1 border border-hairline flex items-center justify-center">
          <Info className="h-6 w-6 text-ink-muted" />
        </div>
        <h2 className="text-xl font-bold text-ink-primary">No Active Analysis Available</h2>
        <p className="text-xs text-ink-muted max-w-sm leading-relaxed">
          You have not submitted a threat to analyze or the previous ephemeral result was cleared.
        </p>
        <Link to="/app/analyze">
          <Button variant="primary">
            <ArrowLeft className="h-4 w-4" />
            Start New Threat Triage
          </Button>
        </Link>
      </div>
    );
  }

  const handleAnalyzeAnother = () => {
    clearAnalysis();
    navigate('/app/analyze');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top action bar & View Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-hairline print:hidden">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="code-chip">TRIAGE VERDICT</span>
            <span className="text-3xs font-mono text-ink-muted">
              {currentResult.reportId || 'CS-LOCAL'}
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-ink-primary">Threat Assessment Result</h1>
          <p className="text-xs text-ink-muted">Analyzed: {currentResult.analyzedAt} IST</p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* View Tab Switcher */}
          <div className="inline-flex rounded-lg border border-hairline p-1 bg-surface-1">
            <button
              type="button"
              onClick={() => setActiveTab('interactive')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                activeTab === 'interactive'
                  ? 'bg-canvas text-ink-primary shadow-sm'
                  : 'text-ink-muted hover:text-ink-primary'
              }`}
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              <span>Interactive Triage</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('report')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                activeTab === 'report'
                  ? 'bg-canvas text-ink-primary shadow-sm'
                  : 'text-ink-muted hover:text-ink-primary'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Threat Report</span>
            </button>
          </div>

          <Link to="/app/analyze/checklist">
            <Button variant="outline" size="sm" className="shrink-0 gap-1.5">
              <ShieldAlert className="h-3.5 w-3.5 text-orange-500" />
              <span className="hidden sm:inline">Response Checklist</span>
              <span className="code-chip text-3xs font-mono ml-0.5">
                {currentResult.actionChecklist.length}
              </span>
            </Button>
          </Link>

          <Button variant="outline" size="sm" onClick={handleAnalyzeAnother} className="shrink-0">
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">New Triage</span>
          </Button>
        </div>
      </div>

      {activeTab === 'report' ? (
        /* Formal Printable Threat Report View */
        <ThreatReportView result={currentResult} />
      ) : (
        /* Interactive Triage View */
        <div className="space-y-8 sm:space-y-9">
          {/* Radial Score Gauge & Headline */}
          <ScoreGauge
            score={currentResult.score}
            tier={currentResult.tier}
            isInconclusive={currentResult.isInconclusive}
            headline={currentResult.headline}
          />

          {/* Evidence Highlighter (Feature 3) */}
          {currentResult.submittedText && (
            <EvidenceHighlighter
              originalText={currentResult.submittedText}
              findings={currentResult.findings}
            />
          )}

          {/* Detailed URL Structural Inspection (Feature 4) */}
          {currentResult.urlAnalyses && currentResult.urlAnalyses.length > 0 && (
            <DetailedUrlInspectionCard urlAnalyses={currentResult.urlAnalyses} />
          )}

          {/* Triggered Indicators Accordion (Feature 1 & 5) */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-1">
              <h3 className="font-bold text-lg sm:text-xl text-ink-primary tracking-tight">
                Triggered Threat Indicators ({currentResult.findings.length})
              </h3>
              <span className="text-xs sm:text-sm font-medium text-ink-secondary">
                Context multiplier: {currentResult.contextMultiplier}x
              </span>
            </div>

            <FindingsAccordion findings={currentResult.findings} />
          </div>

          {/* Explainable Risk Scoring Card (Feature 2 & 6) */}
          {currentResult.scoreBreakdown && (
            <ScoreBreakdownCard
              scoreBreakdown={currentResult.scoreBreakdown}
              tier={currentResult.tier}
            />
          )}

          {/* Incident Response Checklist Link Card */}
          <div className="border border-hairline rounded-lg bg-canvas p-6 sm:p-7 space-y-4 shadow-flat">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="code-chip">DEFENSIVE ACTION PLAN</span>
                  <Badge variant={currentResult.tier === 'very_high' ? 'critical' : currentResult.tier === 'high' ? 'high' : 'moderate'} size="sm">
                    {currentResult.actionChecklist.length} ACTIONABLE STEPS
                  </Badge>
                </div>
                <h3 className="font-bold text-lg sm:text-xl text-ink-primary tracking-tight">
                  Incident Response Checklist
                </h3>
                <p className="text-xs sm:text-sm text-ink-muted leading-relaxed max-w-xl">
                  Step-by-step account containment protocols, golden-hour banking helplines, and evidence preservation guidelines customized for this threat.
                </p>
              </div>

              <Link to="/app/analyze/checklist" className="shrink-0">
                <Button variant="primary" className="gap-2 w-full sm:w-auto">
                  <ShieldAlert className="h-4 w-4" />
                  <span>Open Response Checklist</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>

            {currentResult.actionChecklist.length > 0 && (
              <div className="pt-3 border-t border-hairline/80 space-y-2">
                <span className="text-3xs uppercase tracking-wider text-ink-secondary font-bold block">
                  Top Priority Action:
                </span>
                <div className="p-3 sm:p-3.5 rounded-lg bg-surface-1/40 border border-hairline flex items-center justify-between gap-3 text-xs sm:text-sm text-ink-primary">
                  <div className="flex items-start gap-2.5">
                    <span className="h-2 w-2 rounded-full bg-error mt-1.5 shrink-0" />
                    <span className="leading-relaxed line-clamp-2">
                      {currentResult.actionChecklist[0]}
                    </span>
                  </div>
                  <Link
                    to="/app/analyze/checklist"
                    className="text-cobalt hover:underline text-xs shrink-0 font-medium hidden sm:inline-flex items-center gap-1"
                  >
                    <span>View all {currentResult.actionChecklist.length}</span>
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Supabase Anonymous Telemetry Widget */}
          <FeedbackWidget
            detectedCategory={currentResult.primaryCategory}
            assignedScore={currentResult.score}
          />

          {/* Mandatory Scope & Limitations Disclosure */}
          <div className="border border-hairline rounded-lg p-6 sm:p-7 bg-surface-1/40 space-y-3 text-xs sm:text-sm text-ink-muted leading-relaxed">
            <h4 className="font-bold text-ink-primary text-xs sm:text-sm uppercase tracking-wider">
              Mandatory Analysis Scope & Limitations Disclosure
            </h4>
            <ul className="list-disc pl-5 space-y-2 leading-relaxed">
              {currentResult.limitations.map((limitation, i) => (
                <li key={i} className="leading-relaxed">{limitation}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
