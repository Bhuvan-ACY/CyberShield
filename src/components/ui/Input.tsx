import React from 'react';
import { cn } from '@/lib/utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, error, ...props }, ref) => {
    return (
      <div className="w-full">
        <input
          ref={ref}
          className={cn(
            'flex h-10 w-full rounded-none border border-outline-variant bg-surface-container-lowest px-3 py-2 text-body-md text-on-surface',
            'placeholder:text-on-surface-variant/60 focus:outline-none focus:ring-1 focus:ring-vermilion focus:border-vermilion',
            'disabled:cursor-not-allowed disabled:opacity-50 transition-colors duration-[180ms] ease-tessel',
            error && 'border-error focus:ring-error focus:border-error',
            className
          )}
          {...props}
        />
        {error && <p className="mt-1.5 text-xs text-error font-medium">{error}</p>}
      </div>
    );
  }
);
Input.displayName = 'Input';
