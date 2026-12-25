import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface FooterProps {
  variant?: 'app' | 'landing';
  className?: string;
}

export const Footer: React.FC<FooterProps> = ({ variant = 'app', className }) => {
  const isLanding = variant === 'landing';

  return (
    <footer
      className={cn(
        'bg-surface-container-lowest text-on-surface-variant border-t border-outline-variant transition-colors',
        !isLanding && 'mt-16',
        className
      )}
    >
      <div className="max-w-tessel mx-auto px-gutter py-space-xl flex flex-col lg:flex-row justify-between items-start gap-12">
        {/* Brand Identity Column */}
        <div className="space-y-4 max-w-xs shrink-0">
          <Link
            to={isLanding ? '/' : '/app'}
            className="inline-flex items-center gap-2.5 group select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vermilion"
            aria-label="CyberShield Home"
          >
            <div className="h-8 w-8 rounded bg-surface-container border border-outline-variant flex items-center justify-center text-primary group-hover:border-vermilion transition-colors duration-[180ms] ease-tessel shrink-0">
              <Shield className="h-4 w-4" />
            </div>
            <span className="font-sans font-medium text-title-lg text-text-primary whitespace-nowrap">
              CyberShield
            </span>
          </Link>
          <p className="text-body-sm text-on-surface-variant leading-relaxed">
            Client-side threat triage and 1930 escalation guidance.
          </p>
        </div>

        {/* 4 Link Columns (1 col on narrow phones, 2 on sm, 4 on md+) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 text-body-sm w-full lg:w-auto flex-1">
          {/* Col 1: Triage Platform */}
          <div>
            <h4 className="font-mono font-medium uppercase tracking-[0.14em] text-mono-lg text-on-surface mb-3">
              Triage Platform
            </h4>
            <ul className="space-y-2">
              <li>
                <Link to="/app/analyze" className="hover:text-primary transition-colors">
                  Analyze Suspicious Message
                </Link>
              </li>
              <li>
                <Link to="/app/analyze" className="hover:text-primary transition-colors">
                  Inspect URL Structure
                </Link>
              </li>
              <li>
                <Link to="/app/analyze" className="hover:text-primary transition-colors">
                  App Metadata Evaluation
                </Link>
              </li>
              <li>
                <Link to="/app/training" className="hover:text-primary transition-colors">
                  Scam Simulator &amp; Quizzes
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 2: Resources */}
          <div>
            <h4 className="font-mono font-medium uppercase tracking-[0.14em] text-mono-lg text-on-surface mb-3">
              Resources
            </h4>
            <ul className="space-y-2">
              <li>
                <Link to="/app/awareness" className="hover:text-primary transition-colors">
                  Threat Awareness Center
                </Link>
              </li>
              <li>
                <Link to="/app/safety-guide" className="hover:text-primary transition-colors">
                  Incident Response Checklist
                </Link>
              </li>
              <li>
                <Link to="/app/incident-response" className="hover:text-primary transition-colors">
                  Guided Response Wizard
                </Link>
              </li>
              <li>
                <Link to="/app/about" className="hover:text-primary transition-colors">
                  Scoring &amp; Privacy Limits
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Workspace */}
          <div>
            <h4 className="font-mono font-medium uppercase tracking-[0.14em] text-mono-lg text-on-surface mb-3">
              Workspace
            </h4>
            <ul className="space-y-2">
              <li>
                <Link to="/app/analyze" className="hover:text-primary transition-colors">
                  Start Triage Session
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-primary transition-colors">
                  Sign In
                </Link>
              </li>
              <li>
                <Link to="/signup" className="hover:text-primary transition-colors">
                  Create Account
                </Link>
              </li>
              <li>
                <Link to="/app/about" className="hover:text-primary transition-colors">
                  Zero-Retention Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Official Indian Reporting */}
          <div>
            <h4 className="font-mono font-medium uppercase tracking-[0.14em] text-mono-lg text-on-surface mb-3">
              Official Reporting
            </h4>
            <ul className="space-y-2">
              <li>
                <a
                  href="tel:1930"
                  className="inline-flex items-center gap-1 font-mono font-semibold text-error hover:underline"
                >
                  National Helpline: 1930 <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
              </li>
              <li>
                <a
                  href="https://cybercrime.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-primary transition-colors"
                >
                  cybercrime.gov.in <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
              </li>
              <li>
                <a
                  href="https://sancharsaathi.gov.in/sfc/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-primary transition-colors"
                >
                  DoT Chakshu Portal <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
              </li>
              <li>
                <a
                  href="https://www.cert-in.org.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-primary transition-colors"
                >
                  CERT-In Incident Reporting <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Legal & System Bar */}
      <div className="border-t border-outline-variant/40 py-6 px-gutter max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4 text-label-sm font-mono text-on-surface-variant">
        <div>
          © 2026 CyberShield Defense Engine. Client-side educational threat triage &amp; incident guidance.
        </div>
        <div className="flex gap-6">
          <Link to="/app/about" className="hover:text-primary transition-colors">
            Zero-Retention Privacy
          </Link>
          <Link to="/app/safety-guide" className="hover:text-primary transition-colors">
            1930 Escalation Guide
          </Link>
        </div>
      </div>
    </footer>
  );
};
