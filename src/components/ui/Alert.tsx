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
    warning: 'bg-peach/45 border-outline text-espresso dark:bg-peach/35 dark:border-outline dark:text-on-surface',
    error: 'bg-error-container border-error/45 text-on-error-container',
    success: 'bg-mint border-mint-ink/30 text-mint-ink',
  };

  const icons = {
    info: <Info className="h-4 w-4 text-primary shrink-0 mt-0.5" />,
    warning: <AlertTriangle className="h-4 w-4 text-primary shrink-0 mt-0.5" />,
    error: <AlertCircle className="h-4 w-4 text-error shrink-0 mt-0.5" />,
    success: <CheckCircle2 className="h-4 w-4 text-mint-ink shrink-0 mt-0.5" />,
  };

  return (
    <div
      role="alert"
      className={cn(
        'flex items-start gap-3 rounded-none border p-3.5 text-body-md leading-relaxed',
        variantStyles[variant],
        className
      )}
      {...props}
    >
      {icons[variant]}
      <div className="flex-1 space-y-1">
        {title && <h5 className="font-sans font-medium text-title-sm">{title}</h5>}
        {children && <div className="text-body-sm opacity-95">{children}</div>}
      </div>
    </div>
  );
};
