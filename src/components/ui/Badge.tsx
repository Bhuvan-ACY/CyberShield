import React from 'react';
import { cn } from '@/lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'outline' | 'surface' | 'low' | 'moderate' | 'high' | 'critical' | 'cobalt';
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({
  className,
  variant = 'default',
  size = 'md',
  children,
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center font-mono font-medium rounded-full tracking-wide select-none';

  const variants = {
    default: 'bg-primary-container text-on-primary-container',
    surface: 'bg-surface-container-low text-primary border border-outline-variant',
    outline: 'border border-outline-variant text-on-surface-variant bg-surface-container-lowest',
    low: 'bg-emerald-50 text-emerald-900 border border-emerald-300 dark:bg-surface-container-low dark:text-primary-fixed dark:border-primary-container/50',
    moderate:
      'bg-amber-50 text-amber-900 border border-amber-300 dark:bg-surface-container-low dark:text-tertiary-container dark:border-tertiary-container/50',
    high: 'bg-orange-50 text-orange-900 border border-orange-300 dark:bg-surface-container-low dark:text-orange-300 dark:border-orange-500/50',
    critical:
      'bg-red-50 text-red-900 border border-red-300 dark:bg-error-container dark:text-on-error-container dark:border-error/50',
    cobalt:
      'bg-emerald-50 text-emerald-900 border border-emerald-300 dark:bg-surface-elevated dark:text-primary dark:border-outline',
  };

  const sizes = {
    sm: 'text-[11px] px-2.5 py-0.5',
    md: 'text-xs px-3 py-1',
  };

  return (
    <span className={cn(baseStyles, variants[variant], sizes[size], className)} {...props}>
      {children}
    </span>
  );
};
