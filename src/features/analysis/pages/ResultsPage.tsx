import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAnalysis } from '../context/AnalysisContext';
import { ScoreGauge } from '../components/ScoreGauge';
import { FindingsAccordion } from '../components/FindingsAccordion';
import { FeedbackWidget } from '../components/FeedbackWidget';
import { EvidenceHighlighter } from '../components/EvidenceHighlighter';
import { ScoreBreakdownCard } from '../components/ScoreBreakdownCard';
import { DetailedUrlInspectionCard } from '../components/DetailedUrlInspectionCard';
import { WebsiteContentPreview } from '../components/WebsiteContentPreview';
import { ThreatReportView } from '../components/ThreatReportView';
import { createEmptyWebsiteContentResult } from '@/engine';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Tabs, TabItem } from '@/components/ui/Tabs';
import { Alert } from '@/components/ui/Alert';
import {
  ArrowLeft,
  RotateCcw,
  Info,
  LayoutDashboard,
  FileText,
  ShieldAlert,
  ArrowRight,
  Globe,
  Link as LinkIcon,
  ShieldCheck,
  CheckCircle2,
  Loader2,
  Pencil,
} from 'lucide-react';

type UrlResultTab =
  | 'overview'
  | 'url-evidence'
  | 'website-content'
  | 'content-evidence'
  | 'recommendations';

export const ResultsPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    currentResult,
    urlAssessmentBundle,
    isInspectingWebsite,
    inspectWebsiteForUrl,
    clearAnalysis,
  } = useAnalysis();
  const [activeTab, setActiveTab] = useState<'interactive' | 'report'>('interactive');
  const [urlResultTab, setUrlResultTab] = useState<UrlResultTab>('overview');

  if (!currentResult) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center text-center p-6 space-y-4">
        <div className="h-12 w-12 rounded-full bg-surface-1 border border-hairline flex items-center justify-center">
          <Info className="h-6 w-6 text-ink-muted" />
        </div>
        <h2 className="text-xl font-bold text-ink-primary">No Active Analysis Available</h2>
        <p className="text-body-sm text-on-surface-variant max-w-sm leading-relaxed">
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

  const handleEditUrl = () => {
    navigate('/app/analyze?tab=url');
  };

  const isUrlAssessment = Boolean(
    urlAssessmentBundle ||
      currentResult.primaryCategory === 'url' ||
      currentResult.websiteAnalysis
  );

  const websiteResult =
    urlAssessmentBundle?.websiteContentResult ||
    currentResult.websiteAnalysis ||
    createEmptyWebsiteContentResult('not_requested');

  const urlStructureResult = urlAssessmentBundle?.urlAnalysisResult || currentResult;
  const urlFindings = currentResult.findings.filter((f) => f.sourceLayer !== 'website_content');
  const contentFindings =
    websiteResult.findings.length > 0
      ? websiteResult.findings
      : currentResult.findings.filter((f) => f.sourceLayer === 'website_content');

  const tierBadgeMap = {
    low: 'low' as const,
    moderate: 'moderate' as const,
    high: 'high' as const,
    very_high: 'critical' as const,
  };

  const retrievalBadgeMap = {
    not_requested: { label: 'NOT REQUESTED', variant: 'outline' as const },
    pending: { label: 'PENDING', variant: 'cobalt' as const },
    completed: { label: 'COMPLETED', variant: 'low' as const },
    partially_completed: { label: 'PARTIAL', variant: 'moderate' as const },
    failed: { label: 'FAILED', variant: 'high' as const },
    blocked_by_policy: { label: 'BLOCKED BY POLICY', variant: 'critical' as const },
  };

  const urlResultTabs: TabItem[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="h-3.5 w-3.5" /> },
    {
      id: 'url-evidence',
      label: `URL Evidence (${urlFindings.length})`,
      icon: <LinkIcon className="h-3.5 w-3.5" />,
    },
    { id: 'website-content', label: 'Website Content', icon: <Globe className="h-3.5 w-3.5" /> },
    {
      id: 'content-evidence',
      label: `Content Threat Evidence (${contentFindings.length})`,
      icon: <ShieldAlert className="h-3.5 w-3.5" />,
    },
    {
      id: 'recommendations',
      label: `Recommendations (${currentResult.recommendations.length})`,
      icon: <ShieldCheck className="h-3.5 w-3.5" />,
    },
  ];

  const retrievalBadge = retrievalBadgeMap[websiteResult.status];

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Top action bar & View Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-outline-variant print:hidden">
        <div>
          <div className="mb-1">
            <span className="code-chip whitespace-nowrap">TRIAGE VERDICT</span>
          </div>
          <h1 className="font-sans text-[24px] leading-[30px] tracking-[-0.6px] sm:text-headline-md font-medium text-text-primary">
            Threat Assessment Result
          </h1>
          <p className="text-body-sm text-on-surface-variant">Analyzed: {currentResult.analyzedAt} IST</p>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap w-full sm:w-auto">
          {/* View Tab Switcher */}
          <div className="inline-flex rounded-none border border-outline-variant p-1 bg-surface-container-low w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setActiveTab('interactive')}
              className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-none text-xs font-mono font-medium uppercase tracking-[0.08em] transition-colors ${
                activeTab === 'interactive'
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              <span>Interactive Triage</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('report')}
              className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-none text-xs font-mono font-medium uppercase tracking-[0.08em] transition-colors ${
                activeTab === 'report'
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Threat Report</span>
            </button>
          </div>

          <Link to="/app/analyze/checklist">
            <Button variant="outline" size="sm" className="shrink-0 gap-1.5">
              <ShieldAlert className="h-3.5 w-3.5 text-primary" />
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
      ) : isUrlAssessment ? (
        /* Structured Two-Layer URL & Website Content Assessment Tabs */
        <div className="space-y-6">
          <Tabs
            items={urlResultTabs}
            activeTab={urlResultTab}
            onChange={(id) => setUrlResultTab(id as UrlResultTab)}
          />

          {urlResultTab === 'overview' && (
            <div className="space-y-7">
              <ScoreGauge
                score={currentResult.score}
                tier={currentResult.tier}
                isInconclusive={currentResult.isInconclusive}
                headline={currentResult.headline}
              />

              {/* Clear Separation of URL Structure, Website Content, Retrieval Status, and Combined Result */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="min-w-0 p-4 rounded-none border border-outline-variant bg-surface-container card-hover space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-label-sm font-mono uppercase tracking-wider text-on-surface-variant font-bold">
                      URL Parsing Score
                    </span>
                    <Badge variant={tierBadgeMap[urlStructureResult.tier]} size="sm">
                      {urlStructureResult.tier.toUpperCase().replace('_', ' ')}
                    </Badge>
                  </div>
                  <div className="text-2xl font-mono font-bold text-text-primary">
                    {currentResult.urlStructureScore ?? urlStructureResult.score}
                    <span className="text-xs font-normal text-on-surface-variant">/100</span>
                  </div>
                  <p className="text-body-sm text-on-surface-variant leading-snug">
                    Passive client-side inspection ({urlFindings.length} finding{urlFindings.length === 1 ? '' : 's'}). Runs independently without contacting any server.
                  </p>
                </div>

                <div className="min-w-0 p-4 rounded-none border border-outline-variant bg-surface-container card-hover space-y-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-label-sm font-mono uppercase tracking-wider text-on-surface-variant font-bold">
                      Website Content Score
                    </span>
                    <Badge variant={retrievalBadge.variant} size="sm">
                      {retrievalBadge.label}
                    </Badge>
                  </div>
                  <div className="text-2xl font-mono font-bold text-text-primary">
                    {(websiteResult.status === 'completed' ||
                      websiteResult.status === 'partially_completed') &&
                    typeof websiteResult.contentScore === 'number' ? (
                      <>
                        {websiteResult.contentScore}
                        <span className="text-xs font-normal text-on-surface-variant">/100</span>
                      </>
                    ) : (
                      <span className="text-base font-semibold text-on-surface-variant">Not scored</span>
                    )}
                  </div>
                  <p className="text-body-sm text-on-surface-variant leading-snug">
                    {websiteResult.status === 'not_requested'
                      ? 'Website content has not been inspected.'
                      : websiteResult.status === 'pending' || isInspectingWebsite
                      ? 'Inspecting website…'
                      : websiteResult.status === 'blocked_by_policy'
                      ? websiteResult.errorMessage ||
                        'The inspection service rejected this URL. Check that it has a hostname and no embedded username or password.'
                      : websiteResult.status === 'failed'
                      ? `Content unavailable. ${websiteResult.errorMessage || 'Passive URL findings remain valid.'}`
                      : typeof websiteResult.contentScore === 'number'
                      ? `Analyzed static HTML snapshot (${contentFindings.length} finding${contentFindings.length === 1 ? '' : 's'}).`
                      : 'Website content retrieved (Not scored).'}
                  </p>
                  {websiteResult.status === 'blocked_by_policy' ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleEditUrl}
                      className="w-full mt-1 min-h-[38px]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>Edit URL</span>
                    </Button>
                  ) : (websiteResult.status === 'not_requested' ||
                      websiteResult.status === 'failed' ||
                      websiteResult.status === 'pending' ||
                      isInspectingWebsite) && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isInspectingWebsite || websiteResult.status === 'pending'}
                      onClick={() => void inspectWebsiteForUrl()}
                      className="w-full mt-1 min-h-[38px]"
                    >
                      {isInspectingWebsite || websiteResult.status === 'pending' ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Globe className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {isInspectingWebsite || websiteResult.status === 'pending'
                          ? 'Inspecting website…'
                          : websiteResult.status === 'failed'
                          ? 'Retry Inspect Website'
                          : 'Inspect Website Now'}
                      </span>
                    </Button>
                  )}
                </div>

                <div className="p-4 rounded-xl border border-outline-variant bg-surface-elevated card-hover space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-label-sm font-mono uppercase tracking-wider text-primary font-bold">
                      Combined Assessment
                    </span>
                    <Badge variant={tierBadgeMap[currentResult.tier]} size="sm">
                      {currentResult.tier.toUpperCase().replace('_', ' ')}
                    </Badge>
                  </div>
                  <div className="text-2xl font-mono font-bold text-text-primary">
                    {currentResult.score}
                    <span className="text-xs font-normal text-on-surface-variant">/100</span>
                  </div>
                  <p className="text-body-sm text-on-surface-variant leading-snug">
                    {currentResult.assessmentMode === 'complete_assessment'
                      ? 'Deduplicated combined verdict merging URL structure + extracted page signals.'
                      : 'Currently reflects passive URL parsing only. Optional Website Inspection can add content context.'}
                  </p>
                </div>
              </div>

              {currentResult.submittedText && (
                <EvidenceHighlighter
                  originalText={currentResult.submittedText}
                  findings={currentResult.findings}
                />
              )}

              {currentResult.scoreBreakdown && (
                <ScoreBreakdownCard
                  scoreBreakdown={currentResult.scoreBreakdown}
                  tier={currentResult.tier}
                />
              )}

              {(websiteResult.status === 'completed' ||
                websiteResult.status === 'partially_completed') && (
                <WebsiteContentPreview
                  websiteContentResult={websiteResult}
                  onRequestInspection={() => void inspectWebsiteForUrl()}
                  onEditUrl={handleEditUrl}
                  isInspecting={isInspectingWebsite}
                  hideStatusBadge
                />
              )}
            </div>
          )}

          {urlResultTab === 'url-evidence' && (
            <div className="space-y-6">
              {currentResult.urlAnalyses && currentResult.urlAnalyses.length > 0 && (
                <DetailedUrlInspectionCard urlAnalyses={currentResult.urlAnalyses} />
              )}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-lg text-ink-primary">
                    Passive URL Structural Evidence ({urlFindings.length})
                  </h3>
                  <Badge variant="outline" size="sm">ZERO-NETWORK PARSER</Badge>
                </div>
                <FindingsAccordion findings={urlFindings} />
              </div>
            </div>
          )}

          {urlResultTab === 'website-content' && (
            <WebsiteContentPreview
              websiteContentResult={websiteResult}
              onRequestInspection={() => void inspectWebsiteForUrl()}
              onEditUrl={handleEditUrl}
              isInspecting={isInspectingWebsite}
            />
          )}

          {urlResultTab === 'content-evidence' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-1">
                <h3 className="font-bold text-lg text-ink-primary">
                  Website Content Detection Evidence ({contentFindings.length})
                </h3>
                <Badge variant={retrievalBadge.variant} size="sm">
                  STATUS: {retrievalBadge.label}
                </Badge>
              </div>

              {websiteResult.status !== 'completed' && websiteResult.status !== 'partially_completed' ? (
                <div className="space-y-4">
                  <Alert
                    variant={websiteResult.status === 'blocked_by_policy' ? 'warning' : 'info'}
                    title={
                      websiteResult.status === 'blocked_by_policy'
                        ? 'URL Rejected by Inspection Policy'
                        : websiteResult.status === 'failed'
                        ? 'Content unavailable'
                        : 'Website Content Not Available for Threat Evaluation'
                    }
                  >
                    {websiteResult.errorMessage ||
                      'Trigger explicit Website Content Inspection to retrieve and scan static page content for phishing, brand impersonation, and credential harvesting markers.'}
                  </Alert>
                  {websiteResult.status === 'blocked_by_policy' ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="md"
                      onClick={handleEditUrl}
                      className="min-h-[44px]"
                    >
                      <Pencil className="h-4 w-4" />
                      Edit URL
                    </Button>
                  ) : (websiteResult.status === 'not_requested' || websiteResult.status === 'failed') && (
                    <Button
                      type="button"
                      variant="outline"
                      size="md"
                      disabled={isInspectingWebsite}
                      onClick={() => void inspectWebsiteForUrl()}
                      className="min-h-[44px]"
                    >
                      <Globe className="h-4 w-4" />
                      Run Controlled Website Inspection
                    </Button>
                  )}
                </div>
              ) : (
                <FindingsAccordion findings={contentFindings} />
              )}
            </div>
          )}

          {urlResultTab === 'recommendations' && (
            <div className="space-y-6">
              <div className="border border-outline-variant rounded-xl bg-surface-container p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between gap-2 flex-wrap pb-3 border-b border-outline-variant">
                  <div>
                    <h3 className="font-mono font-bold text-lg text-text-primary">
                      Context-Aware Security Recommendations
                    </h3>
                    <p className="text-body-sm text-on-surface-variant">
                      Defensive guidance derived from combined URL structure and webpage content findings
                    </p>
                  </div>
                  <Link to="/app/analyze/checklist">
                    <Button variant="primary" size="sm" className="gap-1.5">
                      <ShieldAlert className="h-3.5 w-3.5" />
                      <span>Open Interactive Checklist</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                </div>

                <div className="space-y-3">
                  {currentResult.recommendations.map((rec) => (
                    <div
                      key={rec.id}
                      className="p-4 rounded-lg border border-outline-variant bg-surface-container-low space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-primary-container shrink-0" />
                          <span className="font-mono font-semibold text-sm text-text-primary">{rec.title}</span>
                        </div>
                        <Badge
                          variant={
                            rec.priority === 'immediate'
                              ? 'critical'
                              : rec.priority === 'next_steps'
                              ? 'moderate'
                              : 'outline'
                          }
                          size="sm"
                        >
                          {rec.priority.replace('_', ' ').toUpperCase()}
                        </Badge>
                      </div>
                      <p className="text-xs sm:text-sm text-ink-primary pl-6 leading-relaxed">
                        {rec.actionInstructions}
                      </p>
                      <p className="text-xs text-ink-muted pl-6 leading-relaxed">
                        {rec.explanation}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <FeedbackWidget
                detectedCategory={currentResult.primaryCategory}
                assignedScore={currentResult.score}
              />

              <div className="border border-hairline rounded-lg p-6 bg-surface-1/40 space-y-3 text-xs text-ink-muted leading-relaxed">
                <h4 className="font-bold text-ink-primary uppercase tracking-wider">
                  Mandatory Analysis Scope & Limitations Disclosure
                </h4>
                <ul className="list-disc pl-5 space-y-1.5">
                  {currentResult.limitations.map((limitation, i) => (
                    <li key={i}>{limitation}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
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
          <div className="border border-outline-variant rounded-xl bg-surface-container p-6 sm:p-7 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="code-chip">DEFENSIVE ACTION PLAN</span>
                  <Badge variant={currentResult.tier === 'very_high' ? 'critical' : currentResult.tier === 'high' ? 'high' : 'moderate'} size="sm">
                    {currentResult.actionChecklist.length} ACTIONABLE STEPS
                  </Badge>
                </div>
                <h3 className="font-mono font-bold text-lg sm:text-xl text-text-primary tracking-tight">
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
