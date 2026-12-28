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
    'inline-flex items-center max-w-full font-mono font-semibold uppercase rounded-xs tracking-[0.08em] leading-snug tabular-nums select-none';

  const variants = {
    default: 'bg-primary-container text-on-primary-container border border-primary/40',
    surface: 'bg-surface-container-low text-on-surface border border-outline-variant',
    outline: 'border border-outline-variant text-on-surface bg-surface-container-lowest',
    low: 'bg-mint text-mint-ink border border-mint-ink/35',
    moderate: 'bg-peach text-espresso border border-espresso/30',
    high: 'bg-primary-container text-primary border border-primary/45',
    critical: 'bg-error-container text-on-error-container border border-error/55',
    cobalt: 'bg-mint text-mint-ink border border-mint-ink/35',
  };

  const sizes = {
    sm: 'text-xs sm:text-[13px] px-3 py-1 gap-1.5',
    md: 'text-[13px] sm:text-sm px-3.5 py-1.5 gap-1.5',
  };

  return (
    <span className={cn(baseStyles, variants[variant], sizes[size], className)} {...props}>
      {children}
    </span>
  );
};
