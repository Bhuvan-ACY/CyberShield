import React from 'react';
import { cn } from '@/lib/utils';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, error, ...props }, ref) => {
    return (
      <div className="w-full">
        <textarea
          ref={ref}
          className={cn(
            'flex min-h-[140px] w-full rounded-none border border-outline-variant bg-surface-container-lowest p-3 text-body-md text-on-surface',
            'placeholder:text-on-surface-variant/60 focus:outline-none focus:ring-1 focus:ring-vermilion focus:border-vermilion',
            'disabled:cursor-not-allowed disabled:opacity-50 transition-colors duration-[180ms] ease-tessel leading-relaxed',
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
Textarea.displayName = 'Textarea';
