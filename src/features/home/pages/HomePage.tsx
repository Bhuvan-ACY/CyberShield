import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAnalysis } from '@/features/analysis/context/AnalysisContext';
import { useTheme } from '@/features/theme';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { LetterGlitch } from '@/components/ui/LetterGlitch';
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
  const { theme } = useTheme();
  const isDark = theme === 'dark';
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
      <section className="text-center max-w-3xl mx-auto space-y-6 pt-6 pb-6 px-4 sm:pt-10 sm:pb-8 sm:px-8 relative rounded-3xl overflow-hidden border border-hairline/80 bg-surface-1/30 backdrop-blur-sm">
        {/* Subtle Cyber Matrix Letter Glitch Canvas */}
        <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden opacity-25">
          <LetterGlitch
            glitchColors={isDark ? ['#ffffff', '#34d399', '#38bdf8'] : ['#0284c7', '#059669', '#18181b']}
            lightMode={!isDark}
            glitchAmount={0.25}
            speed={0.6}
            flow={0.35}
            centerFade={0.65}
            edgeFade={0.25}
            baseOpacity={isDark ? 0.08 : 0.06}
            spacing={0.6}
            clickEffect="tear"
          />
        </div>

        <div className="relative z-10 space-y-6">
          <div className="inline-flex flex-wrap items-center justify-center gap-2 px-3.5 py-1.5 rounded-full bg-surface-1 border border-hairline text-xs font-semibold text-ink-primary shadow-flat max-w-full">
            <div className="flex items-center gap-1.5">
              <Shield className="h-3.5 w-3.5 text-ink-dark" />
              <span>CYBERSHIELD ENHANCED MVP</span>
            </div>
            <span className="hidden sm:inline text-ink-faint">|</span>
            <span className="text-emerald-700 dark:text-emerald-400 font-medium">100% Client-Side In-Memory Engine</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-ink-dark leading-tight">
            Citizen Threat Triage & Incident Escalation Engine
          </h1>

          <p className="text-base sm:text-lg text-ink-muted leading-relaxed max-w-2xl mx-auto">
            Instant, explainable heuristic detection of phishing messages, digital arrest extortion summons, malicious URLs, and high-hazard mobile app permissions.
          </p>

          {/* Quick Triage Bar */}
          <form onSubmit={handleQuickAnalyze} className="max-w-xl mx-auto pt-2">
            <div className="flex flex-col sm:flex-row gap-2 border border-hairline rounded-lg p-2.5 bg-canvas shadow-flat hover:shadow-halo transition-shadow">
              <input
                type="text"
                value={quickInput}
                onChange={(e) => setQuickInput(e.target.value)}
                placeholder="Paste suspicious SMS, link, or extortion threat..."
                className="flex-1 px-3 py-2.5 text-base text-ink-primary bg-transparent focus:outline-none placeholder:text-ink-faint"
              />
              <Button type="submit" variant="primary" size="md" className="shrink-0 text-sm font-semibold min-h-[44px]">
                <Search className="h-4 w-4" />
                Triage Now
              </Button>
            </div>
          </form>

          {/* Direct Action Links */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
            <Link to="/app/analyze" className="w-full sm:w-auto">
              <Button variant="outline" size="md" className="w-full sm:w-auto text-sm min-h-[44px]">
                Advanced Multi-Tab Analyzer
              </Button>
            </Link>
            <Link to="/app/training" className="w-full sm:w-auto">
              <Button variant="outline" size="md" className="w-full sm:w-auto text-sm min-h-[44px]">
                Practice Scam Simulator
              </Button>
            </Link>
            <Link to="/app/safety-guide" className="w-full sm:w-auto">
              <Button variant="secondary" size="md" className="w-full sm:w-auto text-error font-semibold text-sm min-h-[44px]">
                <PhoneCall className="h-4 w-4" />
                1930 Emergency Guide
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* High-Priority Active Alert Banner */}
      <section className="max-w-4xl mx-auto">
        <div className="border border-amber-300 dark:border-amber-800 bg-amber-50/60 dark:bg-amber-950/30 rounded-lg p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-amber-950 dark:text-amber-200 uppercase tracking-wider">
                Active Citizen Scam Alert: Fake Police & CBI Video Calls
              </h4>
              <p className="text-sm text-amber-900 dark:text-amber-300/90 leading-relaxed">
                Extortionists are impersonating Indian law enforcement over WhatsApp/Skype video calls alleging narcotics parcels. Real police never issue warrants or hold video trials.
              </p>
            </div>
          </div>

          <Link to="/app/awareness" className="shrink-0">
            <Button variant="outline" size="sm" className="bg-canvas border-amber-300 dark:border-amber-700 text-sm font-semibold">
              Read Advisory
            </Button>
          </Link>
        </div>
      </section>

      {/* 4 Threat Domains Grid */}
      <section className="space-y-6 max-w-5xl mx-auto">
        <div className="text-center space-y-1.5">
          <span className="code-chip">HEURISTIC COVERAGE</span>
          <h2 className="text-3xl font-bold text-ink-primary">Core Threat Triage Vectors</h2>
          <p className="text-sm text-ink-muted">
            Engineered specifically to counter high-prevalence social engineering targeting Indian citizens.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {threatDomains.map((domain, i) => (
            <Card key={i} hoverable className="flex flex-col justify-between">
              <div>
                <CardHeader className="pb-3 border-none">
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant={domain.badgeVariant} size="sm">
                      {domain.badge}
                    </Badge>
                  </div>
                  <CardTitle className="text-lg font-bold">{domain.title}</CardTitle>
                </CardHeader>
                <CardDescription className="text-sm text-ink-muted leading-relaxed px-5">
                  {domain.description}
                </CardDescription>
              </div>

              <div className="pt-4 border-t border-surface-1 px-5 mt-4">
                <Link to={domain.link} className="text-sm font-semibold text-cobalt hover:underline inline-flex items-center gap-1.5">
                  Learn Protection Strategies <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Zero-Retention Privacy Promise Callout */}
      <section className="max-w-4xl mx-auto border border-hairline rounded-lg p-6 bg-surface-1/30 space-y-4">
        <div className="flex items-center gap-2">
          <Lock className="h-5 w-5 text-emerald-600" />
          <h3 className="font-bold text-sm text-ink-primary">Zero-Knowledge Client Privacy Architecture</h3>
        </div>
        <p className="text-xs text-ink-muted leading-relaxed">
          CyberShield executes 100% of its regex heuristics, scoring algorithms, and evidence extraction inside your web browser memory. Your messages, links, and personal communications are never transmitted to cloud servers, never recorded in databases, and never used to train machine learning models.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs text-ink-primary">
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>Zero Database Persistence</span>
          </div>
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>No Outbound URL Crawling</span>
          </div>
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>Explainable Scoring Formula</span>
          </div>
        </div>
      </section>
    </div>
  );
};
