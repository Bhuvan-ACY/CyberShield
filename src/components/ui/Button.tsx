import React from 'react';
import { cn } from '@/lib/utils';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', isLoading = false, children, disabled, ...props }, ref) => {
    const baseStyles =
      'group inline-flex items-center justify-center font-mono font-medium uppercase tracking-[0.08em] sm:tracking-[0.12em] text-center leading-snug rounded-none transition-all duration-[180ms] ease-tessel hover:-translate-y-[2px] active:translate-y-0 motion-reduce:hover:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vermilion disabled:pointer-events-none disabled:opacity-45 select-none';

    const variants = {
      primary:
        'bg-primary text-on-primary border border-primary hover:bg-vermilion hover:border-vermilion hover:shadow-hover-glow active:opacity-90',
      secondary:
        'bg-on-surface text-surface border border-on-surface hover:opacity-95 hover:shadow-queue-card active:opacity-85',
      outline:
        'border border-outline-variant bg-surface-container text-on-surface hover:border-vermilion hover:text-primary hover:bg-surface-container-low hover:shadow-hover-glow',
      ghost:
        'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low',
      danger:
        'bg-error text-on-error border border-error hover:opacity-90 hover:shadow-hover-glow',
    };

    const sizes = {
      sm: 'text-xs min-h-[36px] h-auto px-3.5 py-1.5 gap-1.5',
      md: 'text-[13px] min-h-[40px] h-auto px-4 py-2 gap-2',
      lg: 'text-sm min-h-[48px] h-auto px-5 sm:px-6 py-3 gap-2.5',
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        {...props}
      >
        {isLoading && (
          <svg className="animate-spin -ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
          </svg>
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
