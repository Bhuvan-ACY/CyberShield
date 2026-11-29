import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, FileQuestion } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { CyberBackground } from '@/features/landing/components/CyberBackground';
import { useLenisScroll } from '@/hooks/useLenisScroll';

export const NotFoundPage: React.FC = () => {
  useLenisScroll();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-4 bg-black text-neutral-100 relative overflow-hidden">
      <CyberBackground centerFade={0.8} opacity={0.32} />
      <div className="relative z-10 p-8 rounded-2xl bg-neutral-950/80 border border-neutral-800/90 shadow-xl max-w-md w-full flex flex-col items-center">
        <div className="h-14 w-14 rounded-2xl bg-neutral-900 text-neutral-400 flex items-center justify-center mb-4 border border-neutral-700/80">
          <FileQuestion className="h-7 w-7 text-white" />
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-neutral-900 border border-neutral-700/80 text-xs font-mono text-neutral-400 mb-3">
          404 NOT FOUND
        </span>
        <h1 className="text-2xl font-bold text-white mb-2">Route not located</h1>
        <p className="text-sm text-neutral-400 max-w-sm mb-6 leading-relaxed">
          The requested resource or page does not exist. Please return to the CyberShield dashboard or start a threat analysis.
        </p>
        <div className="flex gap-3">
          <Link to="/">
            <Button variant="outline" className="border-neutral-700 bg-neutral-900/60 hover:bg-neutral-800 text-neutral-300">
              <ArrowLeft className="h-4 w-4" />
              Home
            </Button>
          </Link>
          <Link to="/app/analyze">
            <Button className="bg-white hover:bg-neutral-200 text-black font-bold">Analyze Threats</Button>
          </Link>
        </div>
      </div>
    </div>
  );
};
