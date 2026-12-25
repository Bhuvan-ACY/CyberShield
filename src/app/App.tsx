import React, { useEffect } from 'react';
import Lenis from 'lenis';
import { AppProviders } from './providers';
import { AppRoutes } from './routes';

export const App: React.FC = () => {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => 1 - Math.pow(1 - t, 3),
      smoothWheel: true,
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    // Smoothly scroll to in-page #anchor links via Lenis
    const handleAnchorClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) return;

      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;

      const destination = document.querySelector(href);
      if (destination instanceof HTMLElement) {
        event.preventDefault();
        lenis.scrollTo(destination, {
          offset: -72,
          duration: 1.1,
        });
      }
    };

    document.addEventListener('click', handleAnchorClick);

    return () => {
      document.removeEventListener('click', handleAnchorClick);
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  return (
    <AppProviders>
      <div className="min-h-screen bg-vermilion p-[clamp(8px,2.4vw,34px)] transition-colors duration-200 ease-tessel">
        <div className="min-h-[calc(100vh-2*clamp(8px,2.4vw,34px))] bg-surface text-on-surface flex flex-col">
          <AppRoutes />
        </div>
      </div>
    </AppProviders>
  );
};

export default App;
