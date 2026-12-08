import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAnalysis } from '@/features/analysis/context/AnalysisContext';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import {
  Shield,
  ArrowRight,
  Lock,
  PhoneCall,
  Search,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { analyze } = useAnalysis();
  const [quickInput, setQuickInput] = useState('');

  const handleQuickAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickInput.trim()) {
      navigate('/app/analyze');
      return;
    }
    analyze({
      type: 'message',
      messageText: quickInput.trim(),
    });
    navigate('/app/analyze/results');
  };

  const threatDomains = [
    {
      title: 'Digital Arrest Scams',
      badge: 'Critical Threat',
      badgeVariant: 'critical' as const,
      description:
        'Syndicates impersonating CBI, ED, and Police demanding Skype video calls and funds transfer to "court clearance escrow".',
      link: '/app/awareness',
    },
    {
      title: 'Phishing & Credential Theft',
      badge: 'High Frequency',
      badgeVariant: 'high' as const,
      description:
        'Deceptive SMS notifications alleging expired PAN/KYC or electricity power cutoffs designed to harvest passwords and OTPs.',
      link: '/app/awareness',
    },
    {
      title: 'Deceptive Lookalike URLs',
      badge: 'Structural Analysis',
      badgeVariant: 'moderate' as const,
      description:
        'Typosquatting and deceptive subdomains masquerading as official government (.gov.in) and banking portals on mobile address bars.',
      link: '/app/awareness',
    },
    {
      title: 'Sideloaded App Permissions',
      badge: 'Device Security',
      badgeVariant: 'low' as const,
      description:
        'Untrusted APK downloads abusing Android Accessibility and SMS permissions to silently capture banking credentials.',
      link: '/app/awareness',
    },
  ];

  return (
    <div className="space-y-16 py-4">
      {/* Hero Section */}
      <section className="text-center max-w-3xl mx-auto space-y-6 pt-4 sm:pt-8">
        <div className="inline-flex flex-wrap items-center justify-center gap-2 px-3.5 py-1.5 rounded-full bg-surface-container border border-outline-variant text-label-md font-mono text-primary max-w-full">
          <div className="flex items-center gap-1.5">
            <Shield className="h-3.5 w-3.5 text-primary-container" />
            <span>CYBERSHIELD ENHANCED MVP</span>
          </div>
          <span className="hidden sm:inline text-outline">|</span>
          <span className="text-primary-container font-medium">100% Client-Side In-Memory Engine</span>
        </div>

        <h1 className="font-mono text-headline-lg sm:text-4xl lg:text-5xl font-bold tracking-tight text-text-primary leading-tight">
          Citizen Threat Triage &amp; Incident Escalation Engine
        </h1>

        <p className="text-body-lg text-on-surface-variant leading-relaxed max-w-2xl mx-auto">
          Fast, explainable detection for phishing messages, digital arrest scams, malicious URLs, and risky app permissions.
        </p>

        {/* Quick Triage Bar */}
        <form onSubmit={handleQuickAnalyze} className="max-w-xl mx-auto pt-2">
          <div className="flex flex-col sm:flex-row gap-2 border border-outline-variant rounded-lg p-2 bg-surface-container-lowest focus-within:border-primary-container transition-colors">
            <input
              type="text"
              value={quickInput}
              onChange={(e) => setQuickInput(e.target.value)}
              placeholder="Paste suspicious SMS, link, or extortion threat..."
              className="flex-1 px-3 py-2.5 text-body-md text-on-surface bg-transparent focus:outline-none placeholder:text-on-surface-variant/60"
            />
            <Button type="submit" variant="primary" size="md" className="shrink-0 min-h-[44px]">
              <Search className="h-4 w-4" />
              Triage Now
            </Button>
          </div>
        </form>

        {/* Direct Action Links */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link to="/app/analyze" className="w-full sm:w-auto">
            <Button variant="outline" size="md" className="w-full sm:w-auto min-h-[44px]">
              Advanced Multi-Tab Analyzer
            </Button>
          </Link>
          <Link to="/app/training" className="w-full sm:w-auto">
            <Button variant="outline" size="md" className="w-full sm:w-auto min-h-[44px]">
              Practice Scam Simulator
            </Button>
          </Link>
          <Link to="/app/safety-guide" className="w-full sm:w-auto">
            <Button variant="danger" size="md" className="w-full sm:w-auto min-h-[44px]">
              <PhoneCall className="h-4 w-4" />
              1930 Emergency Guide
            </Button>
          </Link>
        </div>
      </section>

      {/* High-Priority Active Alert Banner */}
      <section className="max-w-4xl mx-auto">
        <div className="border border-tertiary-container/50 bg-amber-50 dark:bg-surface-container-low rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-9 h-9 rounded bg-surface-container border border-tertiary-container/40 flex items-center justify-center text-amber-600 dark:text-tertiary-container shrink-0 mt-0.5">
              <AlertTriangle className="h-4 w-4" />
            </div>
            <div className="space-y-1">
              <h4 className="font-mono text-label-md font-bold text-amber-950 dark:text-tertiary-container uppercase tracking-wider">
                Active Citizen Scam Alert: Fake Police &amp; CBI Video Calls
              </h4>
              <p className="text-body-md text-amber-900 dark:text-on-surface-variant leading-relaxed">
                Scammers are faking police video calls over WhatsApp/Skype. Real police never issue warrants or hold video trials.
              </p>
            </div>
          </div>

          <Link to="/app/awareness" className="shrink-0">
            <Button variant="outline" size="sm">
              Read Advisory
            </Button>
          </Link>
        </div>
      </section>

      {/* 4 Threat Domains Grid */}
      <section className="space-y-6 max-w-5xl mx-auto">
        <div className="text-center space-y-2">
          <span className="code-chip">HEURISTIC COVERAGE</span>
          <h2 className="font-mono text-headline-lg font-bold text-text-primary">
            Core Threat Triage Vectors
          </h2>
          <p className="text-body-md text-on-surface-variant">
            Built to detect common social engineering scams targeting Indian citizens.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {threatDomains.map((domain, i) => (
            <Card key={i} hoverable className="flex flex-col justify-between bg-surface-elevated">
              <div>
                <CardHeader className="pb-3 border-none">
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant={domain.badgeVariant} size="sm">
                      {domain.badge}
                    </Badge>
                  </div>
                  <CardTitle>{domain.title}</CardTitle>
                </CardHeader>
                <CardDescription className="text-body-md leading-relaxed">
                  {domain.description}
                </CardDescription>
              </div>

              <div className="pt-4 border-t border-outline-variant/60 mt-5">
                <Link
                  to={domain.link}
                  className="text-label-md font-mono text-primary hover:underline inline-flex items-center gap-1.5"
                >
                  Learn Protection Strategies <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Zero-Retention Privacy Promise Callout */}
      <section className="max-w-4xl mx-auto border border-outline-variant rounded-xl p-6 sm:p-8 bg-surface-container-low space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded bg-surface-container border border-outline-variant flex items-center justify-center text-primary-container shrink-0">
            <Lock className="h-4 w-4" />
          </div>
          <h3 className="font-mono font-semibold text-headline-sm text-text-primary">
            Zero-Knowledge Client Privacy Architecture
          </h3>
        </div>
        <p className="text-body-md text-on-surface-variant leading-relaxed">
          All analysis runs locally in your browser. Nothing is stored or sent to any server.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs font-mono text-on-surface">
          <div className="flex items-center gap-2 p-2.5 rounded bg-surface-container border border-outline-variant">
            <CheckCircle2 className="h-4 w-4 text-primary-container shrink-0" />
            <span>Zero Database Persistence</span>
          </div>
          <div className="flex items-center gap-2 p-2.5 rounded bg-surface-container border border-outline-variant">
            <CheckCircle2 className="h-4 w-4 text-primary-container shrink-0" />
            <span>No Outbound URL Crawling</span>
          </div>
          <div className="flex items-center gap-2 p-2.5 rounded bg-surface-container border border-outline-variant">
            <CheckCircle2 className="h-4 w-4 text-primary-container shrink-0" />
            <span>Explainable Scoring Formula</span>
          </div>
        </div>
      </section>
    </div>
  );
};
