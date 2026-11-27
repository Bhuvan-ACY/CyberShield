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
    <div
      className="hidden lg:flex fixed right-8 top-1/2 -translate-y-1/2 z-40 flex-col items-center gap-3 select-none pointer-events-none"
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

      {/* Vertical 'SCROLL' label */}
      <div className="mt-2 text-[9px] uppercase tracking-[0.25em] text-neutral-500 font-mono rotate-90 origin-center translate-y-2">
        SCROLL
      </div>
    </div>
  );
};
