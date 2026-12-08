import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, FileQuestion } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-gutter bg-surface text-on-surface">
      <div className="p-8 rounded-2xl bg-surface-container-low border border-outline-variant max-w-md w-full flex flex-col items-center">
        <div className="h-14 w-14 rounded-xl bg-surface-container border border-outline-variant text-primary-container flex items-center justify-center mb-5">
          <FileQuestion className="h-7 w-7" />
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container border border-outline-variant text-label-md font-mono text-primary mb-3">
          404 NOT FOUND
        </span>
        <h1 className="font-mono text-headline-md font-semibold text-text-primary mb-2">
          Route not located
        </h1>
        <p className="text-body-md text-on-surface-variant max-w-sm mb-6 leading-relaxed">
          The requested resource or page does not exist. Please return to the CyberShield dashboard or start a threat analysis.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link to="/">
            <Button variant="outline" size="md">
              <ArrowLeft className="h-4 w-4" />
              Home
            </Button>
          </Link>
          <Link to="/app/analyze">
            <Button variant="primary" size="md">
              Analyze Threats
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};
