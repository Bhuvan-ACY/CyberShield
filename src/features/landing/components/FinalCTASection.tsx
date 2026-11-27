import React from 'react';
import { motion } from 'framer-motion';
import { Shield, ArrowRight, BookOpen, ShieldCheck, PhoneCall } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';

export const FinalCTASection: React.FC = () => {
  return (
    <section
      id="final-cta"
      className="relative py-28 sm:py-36 border-t border-neutral-800/80 overflow-hidden text-center"
    >
      {/* Background Central Subtle Neutral Bloom */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[radial-gradient(circle,rgba(255,255,255,0.03)_0%,transparent_70%)] blur-3xl pointer-events-none -z-0" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 relative z-10">
        {/* Large Security Shield Emblem */}
        <motion.div
          whileHover={{ scale: 1.05, rotate: 2 }}
          transition={{ type: 'spring', stiffness: 300, damping: 15 }}
          className="h-20 w-20 sm:h-24 sm:w-24 rounded-3xl bg-neutral-900 border border-neutral-700/80 flex items-center justify-center text-white mx-auto shadow-halo"
        >
          <Shield className="h-10 w-10 sm:h-12 sm:w-12 text-white" />
        </motion.div>

        {/* Section Heading & Subtitle */}
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-neutral-900 border border-neutral-700/60 text-xs font-mono font-semibold text-neutral-300 shadow-sm">
            <ShieldCheck className="h-4 w-4" />
            <span>SECTION 06 — CONTINUOUS PROTECTION</span>
          </div>

          <h2 className="text-4xl sm:text-6xl font-black text-white tracking-tight uppercase leading-tight">
            Your Digital Safety <br />
            Starts Here.
          </h2>

          <p className="text-base sm:text-lg text-neutral-400 max-w-2xl mx-auto leading-relaxed">
            Take a more informed approach to digital security. Examine suspicious content, understand potential risks, and make safer decisions with transparent, explainable triage.
          </p>
        </div>

        {/* Dual Primary & Secondary Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
          <Link to="/app/analyze">
            <Button
              size="lg"
              className="bg-white hover:bg-neutral-200 text-black font-bold px-8 py-3.5 text-base rounded-xl shadow-md transition-all duration-300 gap-2 border-0"
            >
              <span>ANALYZE A THREAT</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>

          <Link to="/app/awareness">
            <Button
              variant="outline"
              size="lg"
              className="border-neutral-700 bg-neutral-900/80 hover:bg-neutral-800 text-neutral-200 font-semibold px-8 py-3.5 text-base rounded-xl gap-2"
            >
              <BookOpen className="h-4 w-4 text-neutral-300" />
              <span>EXPLORE CYBERSECURITY AWARENESS</span>
            </Button>
          </Link>
        </div>

        {/* Indian Citizen Emergency Hotline Reminder */}
        <div className="pt-6">
          <p className="text-xs text-neutral-500 font-mono">
            Active Financial Fraud or Video Coercion Emergency? Immediately call{' '}
            <a href="tel:1930" className="text-white font-bold hover:underline inline-flex items-center gap-1">
              <PhoneCall className="h-3 w-3" /> National Helpline 1930
            </a>
          </p>
        </div>
      </div>
    </section>
  );
};
