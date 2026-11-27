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
        'border-t text-sm text-ink-muted transition-colors',
        isLanding
          ? 'border-neutral-800/80 bg-transparent mt-0'
          : 'border-hairline bg-canvas mt-16',
        className
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 items-center">
          {/* Col 1: Brand Logo */}
          <div className="md:col-span-1 flex items-center justify-start">
            <Link
              to="/app"
              className="flex items-center gap-3.5 group select-none shrink-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt"
              aria-label="CyberShield Home"
            >
              <div className="h-11 w-11 sm:h-12 sm:w-12 rounded-xl bg-surface-1 border border-hairline flex items-center justify-center text-ink-dark group-hover:border-ink-muted/50 transition-all duration-300 shadow-sm shrink-0">
                <Shield className="h-6 w-6 sm:h-6.5 sm:w-6.5 transition-transform duration-300 group-hover:scale-105" />
              </div>
              <span className="font-extrabold text-xl sm:text-2xl tracking-tight text-ink-dark whitespace-nowrap">
                CyberShield
              </span>
            </Link>
          </div>

          {/* Col 2: Platform Navigation */}
          <div className="space-y-2">
            <h4 className="font-semibold text-ink-primary text-xs tracking-wider uppercase">Triage Platform</h4>
            <ul className="space-y-1.5">
              <li>
                <Link to="/app/analyze" className="hover:text-ink-dark transition-colors">
                  Analyze Suspicious Message
                </Link>
              </li>
              <li>
                <Link to="/app/analyze" className="hover:text-ink-dark transition-colors">
                  Inspect URL Structure
                </Link>
              </li>
              <li>
                <Link to="/app/analyze" className="hover:text-ink-dark transition-colors">
                  App Metadata Evaluation
                </Link>
              </li>
              <li>
                <Link to="/app/training" className="hover:text-ink-dark transition-colors">
                  Scam Simulator & Quizzes
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Knowledge & Guides */}
          <div className="space-y-2">
            <h4 className="font-semibold text-ink-primary text-xs tracking-wider uppercase">Resources</h4>
            <ul className="space-y-1.5">
              <li>
                <Link to="/app/awareness" className="hover:text-ink-dark transition-colors">
                  Threat Awareness Center
                </Link>
              </li>
              <li>
                <Link to="/app/safety-guide" className="hover:text-ink-dark transition-colors">
                  Victim Incident Response Checklist
                </Link>
              </li>
              <li>
                <Link to="/app/about" className="hover:text-ink-dark transition-colors">
                  Scoring Methodology & Limits
                </Link>
              </li>
              <li>
                <Link to="/app/about" className="hover:text-ink-dark transition-colors">
                  Zero-Retention Privacy Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Indian Government Helplines */}
          <div className="space-y-2">
            <h4 className="font-semibold text-ink-primary text-xs tracking-wider uppercase">Official Indian Reporting</h4>
            <ul className="space-y-1.5">
              <li>
                <a
                  href="tel:1930"
                  className="inline-flex items-center gap-1 font-semibold text-error hover:text-error-on transition-colors"
                >
                  National Helpline: 1930 <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>
                <a
                  href="https://cybercrime.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-cobalt transition-colors"
                >
                  cybercrime.gov.in <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>
                <a
                  href="https://sancharsaathi.gov.in/sfc/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-cobalt transition-colors"
                >
                  DoT Chakshu Portal <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>
                <a
                  href="https://www.cert-in.org.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-cobalt transition-colors"
                >
                  CERT-In Incident Reporting <ExternalLink className="h-3 w-3" />
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
};
