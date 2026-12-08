import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { cn } from '@/lib/utils';

export interface ThemeToggleProps {
  className?: string;
  size?: 'sm' | 'md';
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ className, size = 'sm' }) => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  const label = isDark
    ? 'Switch to Light Mode (currently Dark Mode)'
    : 'Switch to Dark Mode (currently Light Mode)';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className={cn(
        'relative inline-flex items-center justify-center rounded border border-outline-variant bg-surface-container text-on-surface-variant hover:text-text-primary hover:border-primary-container transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-container shrink-0 select-none cursor-pointer',
        size === 'sm' ? 'h-8 w-8' : 'h-9 w-9',
        className
      )}
    >
      {isDark ? (
        <Sun className="h-4 w-4 text-tertiary-container" />
      ) : (
        <Moon className="h-4 w-4 text-on-surface-variant" />
      )}
      <span className="sr-only">{label}</span>
    </button>
  );
};
