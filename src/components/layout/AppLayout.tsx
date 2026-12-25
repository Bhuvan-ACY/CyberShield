import React from 'react';
import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';

export const AppLayout: React.FC = () => {
  return (
    <div className="flex-1 flex flex-col bg-surface text-on-surface font-sans antialiased selection:bg-primary-container selection:text-on-primary-container w-full max-w-full">
      <Header />
      <main className="flex-1 w-full max-w-tessel mx-auto px-gutter py-10">
        <Outlet />
      </main>
      <Footer variant="landing" />
    </div>
  );
};
