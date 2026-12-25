import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { ChevronDown } from 'lucide-react';

export interface AccordionItemProps {
  id: string;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  badge?: React.ReactNode;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

export const AccordionItem: React.FC<AccordionItemProps> = ({
  title,
  subtitle,
  badge,
  children,
  defaultOpen = false,
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="border border-outline-variant rounded-none overflow-hidden bg-surface-container">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        className="w-full text-left px-5 py-4 flex items-center justify-between gap-3 hover:bg-surface-container-high transition-colors duration-[180ms] ease-tessel focus:outline-none focus-visible:ring-2 focus-visible:ring-vermilion"
      >
        <div className="flex-1 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 pr-2">
          <div>
            <div className="font-sans font-medium text-title-md text-text-primary leading-snug">
              {title}
            </div>
            {subtitle && (
              <div className="text-body-sm text-on-surface-variant mt-1 leading-normal">{subtitle}</div>
            )}
          </div>
          {badge && <div className="shrink-0">{badge}</div>}
        </div>
        <ChevronDown
          className={cn(
            'h-4 w-4 text-on-surface-variant shrink-0 transition-transform duration-[180ms] ease-tessel',
            isOpen && 'transform rotate-180'
          )}
        />
      </button>

      {isOpen && (
        <div className="px-5 py-4 border-t border-outline-variant text-body-md text-on-surface-variant leading-relaxed bg-surface-container-low animate-stage-in">
          {children}
        </div>
      )}
    </div>
  );
};
