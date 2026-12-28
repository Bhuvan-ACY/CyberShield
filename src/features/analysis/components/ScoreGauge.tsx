import React from 'react';
import { RiskTier } from '@/engine/types';
import { Badge } from '@/components/ui/Badge';
import { ShieldAlert, ShieldCheck, AlertTriangle } from 'lucide-react';

interface ScoreGaugeProps {
  score: number;
  tier: RiskTier;
  isInconclusive: boolean;
  headline: string;
}

export const ScoreGauge: React.FC<ScoreGaugeProps> = ({
  score,
  tier,
  isInconclusive,
  headline,
}) => {
  const radius = 74;
  const strokeWidth = 10;
  const circumference = 2 * Math.PI * radius;
  const progress = (score / 100) * circumference;
  const strokeDashoffset = circumference - progress;

  const colorConfig = {
    low: {
      stroke: 'var(--color-emerald)',
      badgeVariant: 'low' as const,
      label: 'Low Risk',
      icon: <ShieldCheck className="h-6 w-6 text-secondary" />,
    },
    moderate: {
      stroke: '#d97706',
      badgeVariant: 'moderate' as const,
      label: 'Moderate Risk',
      icon: <AlertTriangle className="h-6 w-6 text-severity-moderate" />,
    },
    high: {
      stroke: '#fb923c',
      badgeVariant: 'high' as const,
      label: 'High Risk',
      icon: <AlertTriangle className="h-6 w-6 text-orange-400" />,
    },
    very_high: {
      stroke: 'var(--color-error)',
      badgeVariant: 'critical' as const,
      label: 'Very High Risk',
      icon: <ShieldAlert className="h-6 w-6 text-error" />,
    },
  };

  const currentConfig = colorConfig[tier];

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6 p-6 border border-outline-variant rounded-xl bg-surface-container-low">
      {/* Static Radial SVG Gauge */}
      <div className="relative flex items-center justify-center shrink-0">
        <svg width="184" height="184" viewBox="0 0 184 184" className="transform -rotate-90">
          <circle
            cx="92"
            cy="92"
            r={radius}
            stroke="var(--color-surface-container-highest)"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          <circle
            cx="92"
            cy="92"
            r={radius}
            stroke={isInconclusive ? 'var(--color-outline)' : currentConfig.stroke}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={isInconclusive ? circumference : strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            className="transition-all duration-300"
          />
        </svg>

        {/* Inner Score Display */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3">
          <span className="font-mono text-[40px] sm:text-[44px] leading-none font-bold tracking-tight text-text-primary tabular-nums">
            {isInconclusive ? '—' : score}
          </span>
          <span className="font-mono text-label-sm text-on-surface-variant uppercase tracking-wider mt-1.5">
            out of 100
          </span>
        </div>
      </div>

      {/* Details & Classification */}
      <div className="flex-1 space-y-2.5 text-center sm:text-left">
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
          {isInconclusive ? (
            <Badge variant="outline" size="md">
              Inconclusive Context
            </Badge>
          ) : (
            <Badge variant={currentConfig.badgeVariant} size="md">
              {currentConfig.label}
            </Badge>
          )}
          <span className="code-chip">Score: {score}/100</span>
        </div>

        <h2 className="font-mono text-headline-md font-semibold text-text-primary leading-snug">
          {headline}
        </h2>

        <p className="text-body-sm text-on-surface-variant leading-relaxed">
          {isInconclusive
            ? 'The evaluation engine could not establish definitive threat markers due to sparse input.'
            : 'Assessed across heuristic rule categories. Score normalized using contextual weighting and indicator deduplication.'}
        </p>
      </div>
    </div>
  );
};
