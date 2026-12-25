import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, CheckCircle2, Loader2, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ThemeToggle } from '@/features/theme';

export const SignoutPage: React.FC = () => {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const [countdown, setCountdown] = useState(3);
  const [signedOutComplete, setSignedOutComplete] = useState(false);

  useEffect(() => {
    let isMounted = true;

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
    <div className="flex-1 bg-surface flex flex-col justify-between text-on-surface transition-colors">
      {/* Top Header bar with Theme Toggle */}
      <header className="w-full border-b border-outline-variant bg-surface/95 backdrop-blur-md py-3.5 px-4 sm:px-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded bg-surface-container border border-outline-variant flex items-center justify-center text-primary">
            <Shield className="h-4.5 w-4.5" />
          </div>
          <span className="font-sans font-medium text-title-lg text-text-primary">
            CyberShield
          </span>
        </div>
        <ThemeToggle size="sm" />
      </header>

      {/* Main Signing Out Card */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md bg-surface-container border border-outline-variant rounded-none shadow-queue-card p-6 sm:p-8 text-center space-y-6">
          <div className="mx-auto flex items-center justify-center">
            {signedOutComplete ? (
              <div className="w-16 h-16 rounded-none bg-mint border border-mint-ink/30 flex items-center justify-center text-mint-ink">
                <CheckCircle2 className="h-8 w-8" />
              </div>
            ) : (
              <div className="w-16 h-16 rounded-none bg-surface-container-low border border-outline-variant flex items-center justify-center text-primary">
                <Loader2 className="h-7 w-7 animate-spin" />
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <h1 className="font-sans text-headline-sm font-medium text-text-primary">
              {signedOutComplete ? 'Signed Out' : 'Signing Out...'}
            </h1>
            <p className="text-body-md text-on-surface-variant leading-relaxed">
              {signedOutComplete
                ? 'Your session has been securely closed and cleared.'
                : 'Securing and closing your CyberShield session...'}
            </p>
          </div>

          <div className="bg-surface-container-low border border-outline-variant rounded-none px-4 py-3.5 text-center">
            <p className="font-mono text-mono-lg uppercase tracking-[0.14em] text-on-surface">
              Redirecting in{' '}
              <span key={countdown} className="inline-block font-bold text-primary tabular-nums">
                {Math.max(1, countdown)}
              </span>
            </p>
          </div>

          <div className="pt-1">
            <button
              type="button"
              onClick={handleRedirectNow}
              className="group inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-primary hover:underline py-1.5 px-3 rounded transition-colors"
            >
              <span>Click here if not redirected automatically</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </main>

      <footer className="w-full bg-surface-container-lowest border-t border-outline-variant py-4 px-gutter text-center text-body-sm text-on-surface-variant font-mono">
        CyberShield • Citizen Threat Triage &amp; Incident Escalation Engine
      </footer>
    </div>
  );
};
