import React from 'react';
import { motion } from 'framer-motion';

interface ScrollProgressIndicatorProps {
  currentSection: number;
  totalSections?: number;
  progressPercent: number; // 0 to 100
}

export const ScrollProgressIndicator: React.FC<ScrollProgressIndicatorProps> = ({
  currentSection,
  totalSections = 6,
  progressPercent,
}) => {
  const formattedCurrent = String(Math.min(Math.max(currentSection, 1), totalSections)).padStart(2, '0');
  const formattedTotal = String(totalSections).padStart(2, '0');

  return (
    <>
      {/* 1. Universal Top Progress Bar: Clean, sleek indicator visible on mobile, tablet & laptop */}
      <div
        className="fixed top-0 left-0 right-0 h-[2px] bg-neutral-900/60 z-50 pointer-events-none select-none min-[1440px]:hidden"
        aria-hidden="true"
      >
        <motion.div
          className="h-full bg-gradient-to-r from-neutral-600 via-neutral-300 to-white"
          style={{ width: `${Math.min(Math.max(progressPercent, 0), 100)}%` }}
          transition={{ ease: 'easeOut', duration: 0.1 }}
        />
      </div>

      {/* 2. Floating Section Rail: Safely displayed on viewports >= 1440px where margin exists outside the 1280px container */}
      <div
        className="hidden min-[1440px]:flex fixed right-4 2xl:right-8 top-1/2 -translate-y-1/2 z-40 flex-col items-center gap-2.5 select-none pointer-events-none"
        aria-hidden="true"
      >
        {/* Current section indicator number */}
        <span className="font-mono text-xs font-bold text-white tracking-wider">
          {formattedCurrent}
        </span>

        {/* Vertical Progress Track */}
        <div className="relative w-[2px] h-24 bg-neutral-800 rounded-full overflow-hidden">
          <motion.div
            className="absolute top-0 left-0 right-0 bg-gradient-to-b from-white via-neutral-300 to-neutral-500 rounded-full"
            style={{ height: `${Math.min(Math.max(progressPercent, 0), 100)}%` }}
            transition={{ ease: 'easeOut', duration: 0.15 }}
          />
        </div>

        {/* Total section count */}
        <span className="font-mono text-[10px] text-neutral-500 tracking-wider">
          {formattedTotal}
        </span>

        {/* Vertical 'SCROLL' label - Clean stacked characters preventing any transform/rotation overflow */}
        <div className="mt-1 text-[8px] uppercase tracking-[0.2em] text-neutral-500 font-mono flex flex-col items-center leading-[1.1] select-none">
          <span>S</span>
          <span>C</span>
          <span>R</span>
          <span>O</span>
          <span>L</span>
          <span>L</span>
        </div>
      </div>
    </>
  );
};
