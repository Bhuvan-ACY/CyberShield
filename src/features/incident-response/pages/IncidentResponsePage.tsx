import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { ScrollReveal } from '@/components/ui/ScrollReveal';
import {
  INCIDENT_CATEGORIES,
  INCIDENT_QUESTIONS,
  generateIncidentGuidance,
} from '../data/decisionTree';
import { IncidentCategory, IncidentGuidanceResult } from '../types';
import {
  CreditCard,
  ShieldAlert,
  Key,
  Lock,
  Smartphone,
  Link as LinkIcon,
  UserCheck,
  MessageSquare,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  AlertTriangle,
  PhoneCall,
  ExternalLink,
  Printer,
  FileCheck,
  Shield,
  HelpCircle,
} from 'lucide-react';

const ICON_MAP: Record<string, React.ReactNode> = {
  CreditCard: <CreditCard className="h-5 w-5" />,
  ShieldAlert: <ShieldAlert className="h-5 w-5" />,
  Key: <Key className="h-5 w-5" />,
  Lock: <Lock className="h-5 w-5" />,
  Smartphone: <Smartphone className="h-5 w-5" />,
  Link: <LinkIcon className="h-5 w-5" />,
  UserCheck: <UserCheck className="h-5 w-5" />,
  MessageSquare: <MessageSquare className="h-5 w-5" />,
};

export const IncidentResponsePage: React.FC = () => {
  const navigate = useNavigate();

  // Wizard States
  const [selectedCategory, setSelectedCategory] = useState<IncidentCategory | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isResolved, setIsResolved] = useState<boolean>(false);
  const [guidance, setGuidance] = useState<IncidentGuidanceResult | null>(null);
  const [checkedEvidence, setCheckedEvidence] = useState<Record<string, boolean>>({});

  const questions = selectedCategory ? INCIDENT_QUESTIONS[selectedCategory] || [] : [];
  const currentQuestion = questions[currentQuestionIndex];

  const handleSelectCategory = (cat: IncidentCategory) => {
    setSelectedCategory(cat);
    setCurrentQuestionIndex(0);
    setAnswers({});
    setIsResolved(false);
    setGuidance(null);
  };

  const handleAnswerQuestion = (questionId: string, optionId: string) => {
    const nextAnswers = { ...answers, [questionId]: optionId };
    setAnswers(nextAnswers);

    if (currentQuestionIndex + 1 < questions.length) {
      setCurrentQuestionIndex((prev) => prev + 1);
    } else {
      // All questions answered, compute guidance
      if (selectedCategory) {
        const result = generateIncidentGuidance(selectedCategory, nextAnswers);
        setGuidance(result);
        setIsResolved(true);
      }
    }
  };

  const handleBack = () => {
    if (isResolved) {
      setIsResolved(false);
      setCurrentQuestionIndex(Math.max(0, questions.length - 1));
    } else if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1);
    } else {
      setSelectedCategory(null);
    }
  };

  const handleRestart = () => {
    setSelectedCategory(null);
    setCurrentQuestionIndex(0);
    setAnswers({});
    setIsResolved(false);
    setGuidance(null);
    setCheckedEvidence({});
  };

  const toggleEvidenceChecked = (id: string) => {
    setCheckedEvidence((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-hairline pb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Shield className="h-6 w-6 text-cobalt" />
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-ink-primary">
              Incident Response Assistant & Triage
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-ink-muted">
            Guided containment protocol, evidence preservation checklists, and official escalation pathways (1930 / I4C aligned).
          </p>
        </div>

        {selectedCategory && (
          <Button variant="ghost" size="sm" onClick={handleRestart} className="self-start sm:self-auto">
            <RotateCcw className="h-3.5 w-3.5 mr-1" />
            Restart Wizard
          </Button>
        )}
      </div>

      {/* STEP 1: Incident Category Selection */}
      {!selectedCategory && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-ink-muted">
              Step 1: Select the Incident Scenario You Experienced
            </h2>
            <span className="text-xs font-mono text-ink-faint">8 Scenarios Supported</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {INCIDENT_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleSelectCategory(cat.id)}
                className="flex items-start gap-4 p-5 rounded-none border border-outline-variant bg-surface-container card-hover text-left group focus:outline-none focus-visible:ring-2 focus-visible:ring-vermilion min-w-0"
              >
                <div className="p-2.5 rounded-xs bg-surface-container-low border border-outline-variant text-primary group-hover:bg-primary group-hover:text-on-primary group-hover:border-primary transition-colors shrink-0">
                  {ICON_MAP[cat.iconName]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-start justify-between gap-2 mb-1.5">
                    <h3 className="font-mono text-title-sm font-bold text-text-primary group-hover:text-primary transition-colors leading-snug">
                      {cat.title}
                    </h3>
                    {cat.urgencyLevel === 'critical' && (
                      <Badge variant="critical" size="sm" className="shrink-0">
                        URGENT
                      </Badge>
                    )}
                  </div>
                  <p className="text-body-sm text-on-surface-variant leading-relaxed">
                    {cat.shortDesc}
                  </p>
                </div>
              </button>
            ))}
          </div>

          <ScrollReveal>
            <Alert variant="info" title="Privacy Guarantee & Zero Retention">
              This interactive triage runs completely on your device in browser memory. Answers you select are not sent to any database, backend server, or law enforcement agency.
            </Alert>
          </ScrollReveal>
        </div>
      )}

      {/* STEP 2: Contextual Follow-up Questions */}
      {selectedCategory && !isResolved && currentQuestion && (
        <Card className="shadow-flat border-hairline space-y-6">
          <div className="flex items-center justify-between border-b border-hairline pb-3">
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={handleBack} className="h-8 px-2 text-ink-muted">
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Question {currentQuestionIndex + 1} of {questions.length}
              </span>
            </div>

            <div className="flex items-center gap-1.5 text-xs font-mono text-ink-faint">
              <span>{Math.round(((currentQuestionIndex + 1) / questions.length) * 100)}% Completed</span>
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="text-base sm:text-lg font-bold text-ink-primary">
              {currentQuestion.question}
            </h2>
            {currentQuestion.helpText && (
              <p className="text-xs text-ink-muted flex items-center gap-1.5">
                <HelpCircle className="h-3.5 w-3.5 text-ink-faint shrink-0" />
                {currentQuestion.helpText}
              </p>
            )}
          </div>

          <div className="space-y-2.5">
            {currentQuestion.options.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleAnswerQuestion(currentQuestion.id, opt.id)}
                className="w-full flex items-center justify-between p-3.5 rounded-lg border border-hairline bg-surface-1/40 hover:bg-surface-1 hover:border-ink-dark/40 transition-colors text-left group"
              >
                <div>
                  <span className="text-sm font-semibold text-ink-primary block">
                    {opt.label}
                  </span>
                  {opt.description && (
                    <span className="text-xs text-ink-muted mt-0.5 block">
                      {opt.description}
                    </span>
                  )}
                </div>
                <ArrowRight className="h-4 w-4 text-ink-muted group-hover:text-ink-primary group-hover:translate-x-0.5 transition-all shrink-0 ml-2" />
              </button>
            ))}
          </div>

          <div className="pt-2 flex justify-between items-center text-xs text-ink-muted">
            <button
              type="button"
              onClick={() => {
                if (selectedCategory) {
                  const result = generateIncidentGuidance(selectedCategory, answers);
                  setGuidance(result);
                  setIsResolved(true);
                }
              }}
              className="text-xs text-ink-muted hover:text-ink-primary underline underline-offset-2"
            >
              Skip remaining questions and see general containment protocol
            </button>
          </div>
        </Card>
      )}

      {/* STEP 3: Resolved Incident Action Plan & Evidence Checklist */}
      {isResolved && guidance && (
        <div className="space-y-6">
          {/* Printable Action Toolbar */}
          <div className="print:hidden flex flex-wrap items-center justify-between gap-3 p-3.5 bg-surface-container-low border border-outline-variant rounded-none">
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={handleBack}>
                <ArrowLeft className="h-3.5 w-3.5 mr-1" />
                Edit Answers
              </Button>
              <Button variant="ghost" size="sm" onClick={handleRestart}>
                <RotateCcw className="h-3.5 w-3.5 mr-1" />
                Choose Another Scenario
              </Button>
            </div>

            <Button variant="primary" size="sm" onClick={() => window.print()}>
              <Printer className="h-3.5 w-3.5 mr-1" />
              Print Guidance Checklist
            </Button>
          </div>

          {/* Golden Hour Urgent Callout */}
          {guidance.isGoldenHour && (
            <div className="border border-error/50 bg-error-container/25 rounded-xl p-5 sm:p-6 space-y-3">
              <div className="flex items-center gap-2 text-error font-mono font-bold text-sm sm:text-base uppercase tracking-wider">
                <AlertTriangle className="h-5 w-5 shrink-0" />
                <span>GOLDEN HOUR ACTIVE: Funds May Be Frozen in Intermediary Accounts</span>
              </div>
              <p className="text-body-md text-on-surface leading-relaxed">
                Transactions within the last 2 hours can be halted across beneficiary mule banks if reported immediately to the <strong>1930 National Cyber Crime Helpline</strong>. The operator issues an instant lien command through the Indian Financial Cyber Fraud Management System (CFCFRMS).
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <a
                  href="tel:1930"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded bg-error-container text-on-error-container border border-error/40 font-mono font-bold text-xs uppercase tracking-wider hover:opacity-90 transition-opacity"
                >
                  <PhoneCall className="h-4 w-4" />
                  Dial Helpline 1930 Now (Toll Free)
                </a>
                <a
                  href="https://cybercrime.gov.in"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-outline-variant bg-surface-container text-xs font-mono font-semibold text-on-surface hover:border-primary-container transition-colors"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  cybercrime.gov.in
                </a>
              </div>
            </div>
          )}

          {/* Guidance Headline & Summary Card */}
          <Card className="shadow-flat border-hairline space-y-4">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="text-2xs font-mono uppercase px-2 py-0.5 rounded bg-surface-2 border border-hairline text-ink-primary font-bold">
                  {guidance.category.toUpperCase().replace('_', ' ')}
                </span>
                <span className="text-xs text-ink-muted">Actionable Decision Protocol</span>
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-ink-primary">
                {guidance.headline}
              </h2>
              <p className="text-xs sm:text-sm text-ink-muted mt-1 leading-relaxed">
                {guidance.summary}
              </p>
            </div>
          </Card>

          {/* Prioritized Action Plan */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-ink-muted">
              Step 2: Prioritized Action Plan ({guidance.actions.length} Steps)
            </h3>

            <div className="space-y-3">
              {guidance.actions.map((act, idx) => (
                <div
                  key={act.id}
                  className={`p-4 rounded-xl border space-y-2 ${
                    act.urgency === 'immediate'
                      ? 'border-red-500/30 bg-red-500/5'
                      : act.urgency === 'next_steps'
                      ? 'border-amber-500/30 bg-amber-500/5'
                      : 'border-hairline bg-canvas'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-ink-faint">
                        #{idx + 1}
                      </span>
                      <h4 className="text-sm font-bold text-ink-primary">
                        {act.title}
                      </h4>
                    </div>
                    <Badge
                      variant={
                        act.urgency === 'immediate'
                          ? 'critical'
                          : act.urgency === 'next_steps'
                          ? 'moderate'
                          : 'default'
                      }
                      size="sm"
                    >
                      {act.urgency.toUpperCase().replace('_', ' ')}
                    </Badge>
                  </div>

                  <p className="text-xs text-ink-muted leading-relaxed">
                    {act.instructions}
                  </p>

                  {act.officialContact && (
                    <div className="pt-2 flex items-center gap-3 text-xs">
                      {act.officialContact.phone && (
                        <a
                          href={`tel:${act.officialContact.phone}`}
                          className="font-mono font-bold text-cobalt flex items-center gap-1 hover:underline"
                        >
                          <PhoneCall className="h-3 w-3" />
                          {act.officialContact.phone} ({act.officialContact.name})
                        </a>
                      )}
                      {act.officialContact.url && (
                        <a
                          href={act.officialContact.url}
                          target="_blank"
                          rel="noreferrer"
                          className="font-mono text-ink-muted hover:text-ink-primary flex items-center gap-1 hover:underline"
                        >
                          <ExternalLink className="h-3 w-3" />
                          {act.officialContact.name}
                        </a>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Forensic Evidence Preservation Checklist (Phase 5) */}
          {guidance.evidenceChecklist.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-ink-muted flex items-center gap-1.5">
                    <FileCheck className="h-4 w-4 text-cobalt" />
                    Step 3: Forensic Evidence Preservation Checklist
                  </h3>
                  <p className="text-xs text-ink-faint">
                    Mark items as collected. Preserving raw untouched evidence is essential for formal FIR investigation.
                  </p>
                </div>
                <span className="text-xs font-mono text-ink-faint">
                  {Object.values(checkedEvidence).filter(Boolean).length} / {guidance.evidenceChecklist.length} Preserved
                </span>
              </div>

              <div className="space-y-2 border border-hairline rounded-xl p-4 bg-canvas">
                {guidance.evidenceChecklist.map((ev) => {
                  const isChecked = !!checkedEvidence[ev.id];
                  return (
                    <div
                      key={ev.id}
                      onClick={() => toggleEvidenceChecked(ev.id)}
                      className={`p-3 rounded-lg border transition-all cursor-pointer flex items-start gap-3 ${
                        isChecked
                          ? 'border-emerald-500/40 bg-emerald-500/5'
                          : 'border-hairline bg-surface-1/40 hover:bg-surface-1'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => {}} // handled by div
                        className="mt-1 rounded border-hairline text-cobalt cursor-pointer"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className={`text-xs font-bold ${isChecked ? 'text-emerald-700 dark:text-emerald-400 line-through' : 'text-ink-primary'}`}>
                            {ev.label}
                          </span>
                          <span className="text-3xs font-mono uppercase text-ink-muted px-1.5 py-0.5 rounded bg-surface-2 border border-hairline">
                            {ev.importance}
                          </span>
                        </div>
                        <p className="text-2xs text-ink-muted mt-0.5">
                          {ev.description}
                        </p>
                        <p className="text-3xs text-ink-faint mt-1 font-mono">
                          <strong>How to preserve:</strong> {ev.howToPreserve}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Official Emergency & Reporting Contacts */}
          <div className="border-t border-hairline pt-6 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-ink-muted flex items-center gap-1.5">
              <ShieldAlert className="h-4 w-4 text-red-600" />
              Official Indian Law Enforcement & Emergency Portals
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="bg-surface-1 p-3.5 rounded-lg border border-hairline space-y-1">
                <span className="text-3xs font-mono uppercase text-ink-faint font-bold block">Helpline 1930</span>
                <strong className="text-ink-primary block">National Cyber Crime Reporting</strong>
                <p className="text-3xs text-ink-muted">Immediate citizen helpline for financial cyber fraud</p>
                <a href="tel:1930" className="inline-block mt-1 font-mono text-cobalt hover:underline text-xs font-bold">
                  Call 1930 (Toll Free)
                </a>
              </div>

              <div className="bg-surface-1 p-3.5 rounded-lg border border-hairline space-y-1">
                <span className="text-3xs font-mono uppercase text-ink-faint font-bold block">cybercrime.gov.in</span>
                <strong className="text-ink-primary block">Online Complaint Portal</strong>
                <p className="text-3xs text-ink-muted">Official Ministry of Home Affairs cyber crime portal for formal FIR filing</p>
                <a href="https://cybercrime.gov.in" target="_blank" rel="noreferrer" className="inline-block mt-1 text-cobalt hover:underline text-xs">
                  cybercrime.gov.in &rarr;
                </a>
              </div>

              <div className="bg-surface-1 p-3.5 rounded-lg border border-hairline space-y-1">
                <span className="text-3xs font-mono uppercase text-ink-faint font-bold block">sancharsaathi.gov.in</span>
                <strong className="text-ink-primary block">DoT Chakshu / TAFCOP</strong>
                <p className="text-3xs text-ink-muted">Department of Telecommunications spam call & fake SIM reporting</p>
                <a href="https://sancharsaathi.gov.in/sfc/" target="_blank" rel="noreferrer" className="inline-block mt-1 text-cobalt hover:underline text-xs">
                  sancharsaathi.gov.in &rarr;
                </a>
              </div>
            </div>
          </div>

          {/* Quick link to analyze content */}
          <div className="p-4 rounded-xl border border-hairline bg-surface-1/40 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h4 className="text-xs font-bold text-ink-primary uppercase tracking-wider">
                Have message text, links, or QR codes to evaluate?
              </h4>
              <p className="text-xs text-ink-muted">
                Run our local heuristic detection engine to generate an evidence dossier and risk score.
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={() => navigate('/app/analyze')}>
              Open Threat Analyzer &rarr;
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
