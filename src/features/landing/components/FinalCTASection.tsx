import React from 'react';
import { ArrowRight, BookOpen, PhoneCall } from 'lucide-react';
import { Link } from 'react-router-dom';

export const FinalCTASection: React.FC = () => {
  return (
    <section
      id="final-cta"
      className="py-14 sm:py-20 md:py-24 px-4 sm:px-gutter bg-surface-container-low text-on-surface border-t border-outline-variant text-center"
    >
      <div className="max-w-4xl mx-auto space-y-6">
        <span className="font-mono text-label-md text-primary uppercase tracking-wider font-bold block">
          SECTION 06 — CONTINUOUS PROTECTION
        </span>

        <h2 className="font-mono font-bold text-headline-lg sm:text-4xl text-text-primary tracking-tight leading-tight">
          Your Digital Safety Starts Here.
        </h2>

        <p className="text-body-lg text-on-surface-variant max-w-2xl mx-auto leading-relaxed">
          Check suspicious messages, links, and apps with clear, explainable results.
        </p>

        {/* Primary & Secondary Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <Link to="/app/analyze" className="w-full sm:w-auto">
            <button
              type="button"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-primary-container text-on-primary-container font-mono font-semibold text-sm px-8 py-4 rounded hover:opacity-90 transition-opacity"
            >
              <span>ANALYZE A THREAT</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </Link>

          <Link to="/app/awareness" className="w-full sm:w-auto">
            <button
              type="button"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 border border-outline-variant bg-surface-container text-on-surface font-mono font-semibold text-sm px-6 py-4 rounded hover:border-primary-container hover:text-primary transition-colors"
            >
              <BookOpen className="h-4 w-4" />
              <span>EXPLORE AWARENESS</span>
            </button>
          </Link>
        </div>

        {/* Emergency Helpline Reminder */}
        <div className="pt-4">
          <p className="text-xs font-mono text-on-surface-variant">
            Active Financial Fraud or Video Coercion Emergency? Call{' '}
            <a href="tel:1930" className="font-bold text-primary hover:underline inline-flex items-center gap-1">
              <PhoneCall className="h-3 w-3" /> National Helpline 1930
            </a>
          </p>
        </div>
      </div>
    </section>
  );
};
