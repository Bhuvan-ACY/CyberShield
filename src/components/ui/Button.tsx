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
      'inline-flex items-center justify-center font-mono font-semibold rounded transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container disabled:pointer-events-none disabled:opacity-50 select-none';

    const variants = {
      primary: 'bg-primary-container text-on-primary-container hover:opacity-90 active:opacity-80',
      secondary:
        'bg-surface-container-high text-on-surface border border-outline-variant hover:border-primary-container',
      outline:
        'border border-outline-variant bg-surface-container text-on-surface hover:border-primary-container hover:text-primary',
      ghost: 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container',
      danger: 'bg-error-container text-on-error-container border border-error/40 hover:opacity-90',
    };

    const sizes = {
      sm: 'text-xs h-8 px-3 py-1 gap-1.5',
      md: 'text-sm h-10 px-4 py-2 gap-2',
      lg: 'text-sm sm:text-base h-12 px-6 py-3 gap-2.5',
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
