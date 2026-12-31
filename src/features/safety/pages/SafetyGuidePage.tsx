import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { OFFICIAL_INDIAN_RESOURCES, IMMEDIATE_VICTIM_STEPS } from '../data/resources';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { ScrollReveal } from '@/components/ui/ScrollReveal';
import {
  PhoneCall,
  ExternalLink,
  ShieldAlert,
  CheckSquare,
  Square,
  Camera,
} from 'lucide-react';

export const SafetyGuidePage: React.FC = () => {
  const [completedSteps, setCompletedSteps] = useState<Record<number, boolean>>({});

  const toggleStep = (stepNumber: number) => {
    setCompletedSteps((prev) => ({
      ...prev,
      [stepNumber]: !prev[stepNumber],
    }));
  };

  return (
    <div className="space-y-12 max-w-5xl mx-auto">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xs bg-surface-container border border-error/40 text-mono-md font-mono uppercase tracking-[0.14em] text-error">
          <ShieldAlert className="h-3.5 w-3.5 text-error" />
          <span>Emergency Incident Escalation</span>
        </div>
        <h1 className="font-sans text-[28px] leading-[33px] tracking-[-0.8px] sm:text-headline-lg font-medium text-text-primary">
          Safety Guide &amp; Official Indian Reporting
        </h1>
        <p className="text-body-md text-on-surface-variant leading-relaxed">
          Immediate steps for fraud, extortion, or unauthorized debits.
        </p>
      </div>

      {/* Emergency Callout Card: 1930 */}
      <div className="border border-error/50 bg-error-container/25 rounded-xl p-6 sm:p-8 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-block px-2.5 py-0.5 rounded font-mono text-label-sm font-bold bg-error-container text-on-error-container border border-error/40">
              CRITICAL EMERGENCY
            </span>
            <h2 className="font-mono text-headline-md font-bold text-text-primary">
              National Cyber Crime Helpline: 1930
            </h2>
            <p className="text-body-md text-on-surface-variant max-w-xl leading-relaxed">
              Operated by I4C (MHA). Call 1930 immediately to freeze fraudulent bank transfers.
            </p>
          </div>

          <a href="tel:1930" className="shrink-0 w-full sm:w-auto">
            <Button variant="danger" size="lg" className="w-full sm:w-auto min-h-[44px]">
              <PhoneCall className="h-5 w-5" />
              Dial 1930 (Free Hotline)
            </Button>
          </a>
        </div>

        <div className="pt-3 border-t border-error/30 flex flex-wrap gap-4 text-xs font-mono text-on-surface">
          <span><strong>Operates:</strong> 24/7</span>
          <span><strong>Languages:</strong> Regional Languages</span>
          <span><strong>Coverage:</strong> All 36 States &amp; UTs</span>
        </div>
      </div>

      {/* Interactive Incident Assistant Banner */}
      <div className="p-5 sm:p-6 rounded-xl border border-outline-variant bg-surface-container-low flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1.5">
          <span className="code-chip text-label-sm">
            TAILORED ESCALATION WIZARD
          </span>
          <h3 className="font-mono text-headline-sm font-semibold text-text-primary">
            Interactive Incident Response Assistant
          </h3>
          <p className="text-body-sm text-on-surface-variant max-w-xl leading-relaxed">
            Answer a few quick questions for a tailored containment and evidence plan.
          </p>
        </div>
        <Link to="/app/incident-response" className="shrink-0 w-full sm:w-auto">
          <Button variant="primary" size="md" className="w-full sm:w-auto">
            Launch Incident Assistant &rarr;
          </Button>
        </Link>
      </div>

      {/* Immediate Incident Checklist */}
      <div className="space-y-4">
        <div>
          <span className="code-chip mb-1">INTERACTIVE GUIDE</span>
          <h2 className="font-mono text-headline-md font-bold text-text-primary">
            Immediate Victim Action Checklist
          </h2>
          <p className="text-body-sm text-on-surface-variant">
            Tick off each critical task to ensure forensic preservation and financial containment.
          </p>
        </div>

        <div className="space-y-3">
          {IMMEDIATE_VICTIM_STEPS.map((step) => {
            const isDone = !!completedSteps[step.stepNumber];
            return (
              <div
                key={step.stepNumber}
                onClick={() => toggleStep(step.stepNumber)}
                className={`p-4 rounded-lg border cursor-pointer ${
                  isDone
                    ? 'bg-surface-container-lowest border-outline-variant/60 opacity-75 transition-colors'
                    : 'bg-surface-container border-outline-variant card-hover'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div className="mt-0.5 shrink-0 text-on-surface">
                    {isDone ? (
                      <CheckSquare className="h-5 w-5 text-primary" />
                    ) : (
                      <Square className="h-5 w-5 text-on-surface-variant" />
                    )}
                  </div>

                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="code-chip">Step {step.stepNumber}</span>
                      <h4
                        className={`font-mono text-sm font-semibold ${
                          isDone ? 'line-through text-outline' : 'text-text-primary'
                        }`}
                      >
                        {step.title}
                      </h4>
                    </div>

                    <p className="text-body-md text-on-surface-variant leading-relaxed">
                      {step.description}
                    </p>

                    <div className="text-xs font-mono font-semibold text-primary bg-surface-container-low border border-outline-variant rounded px-2.5 py-1 inline-block">
                      {step.actionLabel}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Forensic Evidence Checklist */}
      <ScrollReveal>
        <div className="border border-outline-variant rounded-none p-6 bg-surface-container space-y-4">
        <div className="flex items-center gap-2">
          <Camera className="h-5 w-5 text-primary" />
          <h3 className="font-mono text-headline-sm font-semibold text-text-primary">
            Forensic Evidence Documentation Guide
          </h3>
        </div>
        <p className="text-body-sm text-on-surface-variant leading-relaxed">
          Before blocking fraudsters or deleting apps, gather these essential items required by cyber police officers when filing your formal complaint:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div className="p-4 rounded-lg bg-surface-container-low border border-outline-variant space-y-1.5">
            <span className="font-mono font-semibold text-xs text-primary block">1. Financial Evidence</span>
            <ul className="list-disc pl-4 text-body-sm text-on-surface-variant space-y-1">
              <li>Bank statement showing debit entry</li>
              <li>12-digit UTR (Unique Transaction Reference) number</li>
              <li>Suspect's UPI handle, QR code, or beneficiary account number</li>
            </ul>
          </div>

          <div className="p-4 rounded-lg bg-surface-container-low border border-outline-variant space-y-1.5">
            <span className="font-mono font-semibold text-xs text-primary block">2. Communication Evidence</span>
            <ul className="list-disc pl-4 text-body-sm text-on-surface-variant space-y-1">
              <li>Uncropped screenshots of WhatsApp or Skype chat histories</li>
              <li>Call logs showing timestamps and suspect's phone numbers</li>
              <li>Raw SMS text containing sender headers (e.g. AX-SBINB)</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Verified Official Directory Grid */}
      <div className="space-y-4">
        <div>
          <span className="code-chip mb-1">OFFICIAL DIRECTORY</span>
          <h2 className="text-xl font-bold text-ink-primary">Verified Indian Escalation Portals</h2>
          <p className="text-xs text-ink-muted">
            Direct access to official law enforcement, telecommunications, and national security portals.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {OFFICIAL_INDIAN_RESOURCES.map((resource) => (
            <Card key={resource.id} hoverable className="flex flex-col justify-between">
              <div>
                <CardHeader className="pb-3 border-none">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <Badge variant="surface" size="sm">
                      {resource.badge}
                    </Badge>
                  </div>
                  <CardTitle className="text-lg leading-snug">{resource.name}</CardTitle>
                  <p className="text-xs font-semibold text-ink-secondary mt-0.5">
                    {resource.authority}
                  </p>
                </CardHeader>

                <CardContent className="pt-0">
                  <p className="text-sm text-ink-muted leading-relaxed">
                    {resource.purpose}
                  </p>
                </CardContent>
              </div>

              <div className="pt-4 border-t border-surface-1 mt-4">
                {resource.isDialable ? (
                  <a href={resource.contactUrlOrPhone}>
                    <Button variant="danger" size="sm" className="w-full">
                      <PhoneCall className="h-3.5 w-3.5" />
                      Direct Dial 1930
                    </Button>
                  </a>
                ) : (
                  <a href={resource.contactUrlOrPhone} target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" size="sm" className="w-full">
                      Visit Official Portal
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Button>
                  </a>
                )}
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Disclaimers Notice */}
      </ScrollReveal>
      <ScrollReveal delayMs={60}>
        <Alert variant="warning" title="Informational Notice on Law Enforcement Reporting">
          CyberShield is an independent, client-side educational threat triage engine. It does not automatically file police complaints or generate official First Information Reports (FIRs). To initiate official police action and freeze stolen money, you must contact 1930 or file a report at <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer" className="underline font-semibold">cybercrime.gov.in</a>.
        </Alert>
      </ScrollReveal>
    </div>
  );
};
