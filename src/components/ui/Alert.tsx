import React from 'react';
import { cn } from '@/lib/utils';
import { AlertCircle, AlertTriangle, CheckCircle2, Info } from 'lucide-react';

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'info' | 'warning' | 'error' | 'success';
  title?: string;
}

export const Alert: React.FC<AlertProps> = ({
  className,
  variant = 'info',
  title,
  children,
  ...props
}) => {
  const variantStyles = {
    info: 'bg-surface-container-low border-outline-variant text-on-surface',
    warning:
      'bg-amber-50 border-amber-300 text-amber-950 dark:bg-surface-container-low dark:border-tertiary-container/40 dark:text-tertiary',
    error:
      'bg-red-50 border-red-300 text-red-950 dark:bg-error-container/70 dark:border-error/40 dark:text-on-error-container',
    success:
      'bg-emerald-50 border-emerald-300 text-emerald-950 dark:bg-surface-container-low dark:border-primary-container/40 dark:text-primary',
  };

  const icons = {
    info: <Info className="h-4 w-4 text-primary shrink-0 mt-0.5" />,
    warning: <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-tertiary-container shrink-0 mt-0.5" />,
    error: <AlertCircle className="h-4 w-4 text-red-600 dark:text-error shrink-0 mt-0.5" />,
    success: <CheckCircle2 className="h-4 w-4 text-emerald-700 dark:text-primary-container shrink-0 mt-0.5" />,
  };

  return (
    <div
      role="alert"
      className={cn(
        'flex items-start gap-3 rounded-lg border p-3.5 text-body-md leading-relaxed',
        variantStyles[variant],
        className
      )}
      {...props}
    >
      {icons[variant]}
      <div className="flex-1 space-y-1">
        {title && <h5 className="font-mono font-semibold text-sm">{title}</h5>}
        {children && <div className="text-xs sm:text-sm opacity-95">{children}</div>}
      </div>
    </div>
  );
};
