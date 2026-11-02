import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, CheckCircle2, Loader2, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { ThemeToggle } from '@/features/theme';

export const SignoutPage: React.FC = () => {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const [countdown, setCountdown] = useState(3);
  const [signedOutComplete, setSignedOutComplete] = useState(false);

  useEffect(() => {
    let isMounted = true;

    // Trigger Supabase sign out immediately
    const performSignOut = async () => {
      try {
        await signOut();
      } catch (err) {
        console.error('Sign out error:', err);
      } finally {
        if (isMounted) {
          setSignedOutComplete(true);
        }
      }
    };

    performSignOut();

    // 3-second countdown timer interval
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          navigate('/', { replace: true });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [signOut, navigate]);

  const handleRedirectNow = () => {
    navigate('/', { replace: true });
  };

  return (
    <div className="min-h-screen bg-canvas flex flex-col justify-between text-ink-primary transition-colors">
      {/* Top Header bar with Theme Toggle */}
      <header className="w-full border-b border-hairline py-3.5 px-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-surface-1 border border-hairline flex items-center justify-center text-ink-dark">
            <Shield className="h-4.5 w-4.5" />
          </div>
          <span className="font-bold text-base sm:text-lg tracking-tight text-ink-dark">
            CyberShield
          </span>
        </div>
        <ThemeToggle size="sm" />
      </header>

      {/* Main Signing Out Card */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <motion.div
          initial={{ opacity: 0, y: 12, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-md bg-canvas border border-hairline rounded-xl p-6 sm:p-8 shadow-modal text-center space-y-6"
        >
          {/* Animated Status Icon */}
          <div className="relative mx-auto w-18 h-18 flex items-center justify-center">
            <AnimatePresence mode="wait">
              {signedOutComplete ? (
                <motion.div
                  key="complete"
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 350, damping: 22 }}
                  className="relative w-16 h-16 rounded-full bg-surface-1 border border-hairline flex items-center justify-center text-emerald-500 ring-4 ring-emerald-500/10 shadow-xs"
                >
                  <CheckCircle2 className="h-8 w-8 text-emerald-500" />
                </motion.div>
              ) : (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.2 }}
                  className="relative w-16 h-16 rounded-full bg-surface-1 border border-hairline flex items-center justify-center text-cobalt ring-4 ring-cobalt/10 shadow-xs"
                >
                  <Loader2 className="h-7 w-7 animate-spin text-cobalt" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Heading and Feedback */}
          <div className="space-y-1.5">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-ink-dark">
              {signedOutComplete ? 'Signed Out' : 'Signing Out...'}
            </h1>
            <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
              {signedOutComplete
                ? 'Your session has been securely closed and cleared.'
                : 'Securing and closing your CyberShield session...'}
            </p>
          </div>

          {/* Progress / Countdown Visual */}
          <div className="bg-surface-1 border border-hairline rounded-lg p-3.5 sm:p-4 space-y-2.5 text-left">
            <div className="text-xs font-medium text-ink-muted flex items-center justify-between">
              <span className="text-ink-primary font-medium">Redirecting to Home</span>
              <AnimatePresence mode="wait">
                <motion.span
                  key={countdown}
                  initial={{ opacity: 0.4, y: -2 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 2 }}
                  transition={{ duration: 0.15 }}
                  className="font-mono font-bold text-ink-dark text-xs sm:text-sm bg-canvas px-2 py-0.5 rounded border border-hairline"
                >
                  {countdown}s
                </motion.span>
              </AnimatePresence>
            </div>

            {/* Continuous smooth progress bar (3 seconds) */}
            <div className="w-full bg-canvas rounded-full h-1.5 overflow-hidden border border-hairline">
              <motion.div
                className="bg-cobalt h-full rounded-full"
                initial={{ width: '0%' }}
                animate={{ width: '100%' }}
                transition={{ duration: 3, ease: 'linear' }}
              />
            </div>
          </div>

          {/* Immediate Action Option with animated hover arrow */}
          <div className="pt-1">
            <button
              type="button"
              onClick={handleRedirectNow}
              className="group inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-ink-dark transition-colors py-1.5 px-3 rounded-lg hover:bg-surface-1"
            >
              <span>Click here if not redirected automatically</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
            </button>
          </div>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-hairline py-3.5 px-6 text-center text-xs text-ink-muted">
        CyberShield • Citizen Threat Triage & Incident Escalation Engine
      </footer>
    </div>
  );
};
