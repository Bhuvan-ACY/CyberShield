import React from 'react';
import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';
import { useLenisScroll } from '@/hooks/useLenisScroll';
import { CyberBackground } from '@/features/landing/components/CyberBackground';

export const AppLayout: React.FC = () => {
  useLenisScroll();

  return (
    <div className="min-h-screen flex flex-col bg-black text-neutral-100 font-sans antialiased selection:bg-white/20 relative overflow-x-hidden w-full max-w-full">
      {/* Cyber Heuristic Letter Glitch Atmospheric Background */}
      <CyberBackground centerFade={0.5} opacity={0.28} />

      <Header />
      <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>
      <Footer variant="landing" />
    </div>
  );
};
