import React from 'react';
import { ArrowRight, BookOpen, PhoneCall } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';

export const FinalCTASection: React.FC = () => {
  return (
    <section
      id="final-cta"
      className="py-16 sm:py-section px-4 sm:px-gutter bg-peach/45 dark:bg-surface-container-low text-on-surface border-t border-outline-variant text-center"
    >
      <div className="max-w-3xl mx-auto space-y-6">
        <span className="font-mono text-mono-lg text-primary uppercase tracking-[0.14em] block">
          SECTION 06 — CONTINUOUS PROTECTION
        </span>

        <h2 className="font-sans font-medium text-[26px] leading-[31px] tracking-[-0.78px] sm:text-headline-lg text-text-primary">
          Your Digital Safety Starts Here.
        </h2>

        <p className="text-body-lg text-on-surface-variant max-w-2xl mx-auto leading-relaxed">
          Check suspicious messages, links, and apps safely.
        </p>

        {/* Primary Split-Box & Secondary Action Buttons */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-4 pt-4">
          <Link to="/app/analyze" className="w-full sm:w-auto">
            <Button variant="primary" size="lg" className="w-full sm:w-auto px-0 py-0 gap-0 overflow-hidden">
              <span className="flex-1 sm:flex-initial px-5 sm:px-6 py-3 text-center">ANALYZE A THREAT</span>
              <span className="h-full px-3.5 border-l border-on-primary/25 flex items-center justify-center shrink-0">
                <ArrowRight className="h-4 w-4 transition-transform duration-[180ms] ease-tessel group-hover:translate-x-0.5" />
              </span>
            </Button>
          </Link>

          <Link to="/app/awareness" className="w-full sm:w-auto">
            <Button variant="outline" size="lg" className="w-full sm:w-auto px-6">
              <BookOpen className="h-4 w-4" />
              <span>EXPLORE AWARENESS</span>
            </Button>
          </Link>
        </div>

        {/* Emergency Helpline Reminder */}
        <div className="pt-4">
          <p className="text-body-sm text-on-surface-variant">
            Active Financial Fraud or Video Coercion Emergency? Call{' '}
            <a
              href="tel:1930"
              className="font-mono font-semibold text-primary hover:underline inline-flex items-center gap-1"
            >
              <PhoneCall className="h-3.5 w-3.5" /> National Helpline 1930
            </a>
          </p>
        </div>
      </div>
    </section>
  );
};
