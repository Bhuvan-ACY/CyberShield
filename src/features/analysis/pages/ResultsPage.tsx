import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAnalysis } from '../context/AnalysisContext';
import { ScoreGauge } from '../components/ScoreGauge';
import { FindingsAccordion } from '../components/FindingsAccordion';
import { ActionableChecklist } from '../components/ActionableChecklist';
import { FeedbackWidget } from '../components/FeedbackWidget';
import { EvidenceHighlighter } from '../components/EvidenceHighlighter';
import { ScoreBreakdownCard } from '../components/ScoreBreakdownCard';
import { DetailedUrlInspectionCard } from '../components/DetailedUrlInspectionCard';
import { ThreatReportView } from '../components/ThreatReportView';
import { Button } from '@/components/ui/Button';
import { ArrowLeft, RotateCcw, Info, LayoutDashboard, FileText } from 'lucide-react';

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
        <div className="space-y-6">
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
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
              <h3 className="font-bold text-lg text-ink-primary">
                Triggered Threat Indicators ({currentResult.findings.length})
              </h3>
              <span className="text-xs text-ink-secondary">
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

          {/* Remedial Action Checklist (Feature 8) */}
          <ActionableChecklist result={currentResult} />

          {/* Supabase Anonymous Telemetry Widget */}
          <FeedbackWidget
            detectedCategory={currentResult.primaryCategory}
            assignedScore={currentResult.score}
          />

          {/* Mandatory Scope & Limitations Disclosure */}
          <div className="border border-hairline rounded-lg p-5 bg-surface-1/40 space-y-2.5 text-xs text-ink-muted">
            <h4 className="font-bold text-ink-primary text-xs uppercase tracking-wider">
              Mandatory Analysis Scope & Limitations Disclosure
            </h4>
            <ul className="list-disc pl-4 space-y-1.5 leading-relaxed">
              {currentResult.limitations.map((limitation, i) => (
                <li key={i}>{limitation}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
