import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';

export const AuthCallbackPage: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    if (!supabase) {
      navigate('/login', { replace: true });
      return;
    }

    let cancelled = false;
    const params = new URLSearchParams(window.location.search);
    const hasAuthParams =
      params.has('code') ||
      params.has('token_hash') ||
      window.location.hash.includes('access_token=');

    if (params.has('error')) {
      navigate('/login', { replace: true });
      return;
    }

    const completeRedirect = (hasSession: boolean) => {
      if (cancelled) return;
      cancelled = true;
      navigate(hasSession ? '/app' : '/login', { replace: true });
    };

    // Listen for PKCE / hash exchange completion emitted by Supabase client
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (
        session &&
        (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'INITIAL_SESSION')
      ) {
        completeRedirect(true);
      }
    });

    const timeoutId = hasAuthParams
      ? window.setTimeout(() => completeRedirect(false), 3500)
      : undefined;

    supabase.auth
      .getSession()
      .then(({ data: { session } }) => {
        if (session) {
          completeRedirect(true);
        } else if (!hasAuthParams) {
          completeRedirect(false);
        }
      })
      .catch(() => completeRedirect(false));

    return () => {
      cancelled = true;
      if (timeoutId !== undefined) {
        window.clearTimeout(timeoutId);
      }
      subscription.unsubscribe();
    };
  }, [navigate]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center space-y-3 bg-surface text-on-surface">
      <div className="h-8 w-8 border-2 border-outline-variant border-t-primary rounded-full animate-spin" />
      <span className="text-sm font-medium text-on-surface-variant">
        Authenticating CyberShield Session...
      </span>
    </div>
  );
};
