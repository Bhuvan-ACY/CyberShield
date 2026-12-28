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
    'inline-flex items-center font-mono font-semibold uppercase rounded-xs tracking-[0.08em] leading-snug tabular-nums select-none';

  const variants = {
    default: 'bg-primary-container text-on-primary-container border border-primary/20',
    surface: 'bg-surface-container-low text-on-surface-variant border border-outline-variant',
    outline: 'border border-outline-variant text-on-surface-variant bg-surface-container-lowest',
    low: 'bg-mint text-mint-ink border border-mint-ink/25',
    moderate: 'bg-peach text-espresso border border-espresso/20',
    high: 'bg-primary-container text-primary border border-primary/35',
    critical: 'bg-error-container text-on-error-container border border-error/45',
    cobalt: 'bg-mint text-mint-ink border border-mint-ink/30',
  };

  const sizes = {
    sm: 'text-[11px] sm:text-xs px-2 py-0.5',
    md: 'text-xs px-2.5 py-1',
  };

  return (
    <span className={cn(baseStyles, variants[variant], sizes[size], className)} {...props}>
      {children}
    </span>
  );
};
