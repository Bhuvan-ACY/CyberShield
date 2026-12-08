import React, { useState } from 'react';
import { ScoreBreakdown, RiskTier } from '@/engine/types';
import { Calculator, ChevronDown, ChevronUp, ShieldCheck, Zap } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';

interface ScoreBreakdownCardProps {
  scoreBreakdown: ScoreBreakdown;
  tier: RiskTier;
}

export const ScoreBreakdownCard: React.FC<ScoreBreakdownCardProps> = ({
  scoreBreakdown,
  tier,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const tierBadgeMap = {
    low: 'low' as const,
    moderate: 'moderate' as const,
    high: 'high' as const,
    very_high: 'critical' as const,
  };

  return (
    <div className="border border-outline-variant rounded-xl bg-surface-container p-5 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-outline-variant">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded bg-surface-container-low border border-outline-variant flex items-center justify-center shrink-0">
            <Calculator className="h-4 w-4 text-primary-container" />
          </div>
          <div>
            <h3 className="font-mono font-semibold text-sm sm:text-base text-text-primary">
              Explainable Risk Scoring Breakdown
            </h3>
            <p className="text-body-sm text-on-surface-variant">
              Deterministic mathematical calculation without probabilistic black boxes
            </p>
          </div>
        </div>

        <Badge variant={tierBadgeMap[tier]} size="sm">
          {tier.toUpperCase().replace('_', ' ')} RISK ({scoreBreakdown.finalScore}/100)
        </Badge>
      </div>

      {/* Math Formula Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
        <div className="bg-surface-container-lowest p-3 rounded-lg border border-outline-variant">
          <span className="block text-label-sm font-mono uppercase tracking-wider text-on-surface-variant font-bold">
            Base Points
          </span>
          <span className="text-lg font-mono font-bold text-text-primary">
            {scoreBreakdown.baseScore}
          </span>
          <span className="block text-3xs text-outline">Sum of matched rules</span>
        </div>

        <div className="bg-surface-container-lowest p-3 rounded-lg border border-outline-variant">
          <span className="block text-label-sm font-mono uppercase tracking-wider text-on-surface-variant font-bold">
            Deduplication
          </span>
          <span className="text-lg font-mono font-bold text-primary-container">
            -{scoreBreakdown.deduplicationSavings}
          </span>
          <span className="block text-3xs text-outline">Overlapping rules saved</span>
        </div>

        <div className="bg-surface-container-lowest p-3 rounded-lg border border-outline-variant">
          <span className="block text-label-sm font-mono uppercase tracking-wider text-on-surface-variant font-bold">
            Context Factor
          </span>
          <span className="text-lg font-mono font-bold text-primary">
            {scoreBreakdown.contextMultiplier}x
          </span>
          <span className="block text-3xs text-outline">Compound / advisory scale</span>
        </div>

        <div className="bg-surface-container-low p-3 rounded-lg border border-primary-container/50">
          <span className="block text-label-sm font-mono uppercase tracking-wider text-primary font-bold">
            Final Score
          </span>
          <span className="text-lg font-mono font-bold text-text-primary">
            {scoreBreakdown.finalScore}
            <span className="text-xs text-on-surface-variant">/100</span>
          </span>
          <span className="block text-3xs text-outline">Clamped range [0, 100]</span>
        </div>
      </div>

      {/* Context Adjustments List */}
      {scoreBreakdown.contextAdjustments.length > 0 && (
        <div className="bg-surface-1/50 rounded-lg p-3 border border-hairline space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-ink-primary uppercase tracking-wider">
            <Zap className="h-3.5 w-3.5 text-amber-500" />
            Applied Context Modifiers
          </div>
          <ul className="space-y-1">
            {scoreBreakdown.contextAdjustments.map((adj, i) => (
              <li key={i} className="text-xs text-ink-muted flex items-start gap-1.5">
                <span className="text-ink-faint">•</span>
                <span>{adj}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Toggle Details Button */}
      <button
        type="button"
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-center gap-1 text-xs font-semibold text-cobalt hover:text-cobalt/80 transition-colors py-1 select-none"
      >
        {isExpanded ? (
          <>
            <span>Hide Contributing Factor Calculation</span>
            <ChevronUp className="h-3.5 w-3.5" />
          </>
        ) : (
          <>
            <span>Show Contributing Rule Itemization ({scoreBreakdown.contributingFactors.length} Rules)</span>
            <ChevronDown className="h-3.5 w-3.5" />
          </>
        )}
      </button>

      {/* Expandable Contributing Rules Table */}
      {isExpanded && (
        <div className="border border-hairline rounded-lg overflow-hidden animate-fadeIn">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-surface-1 text-ink-muted border-b border-hairline font-semibold">
                <tr>
                  <th className="p-2.5">Rule / Indicator</th>
                  <th className="p-2.5">Severity</th>
                  <th className="p-2.5 text-right">Base Weight</th>
                  <th className="p-2.5 text-right">Adjusted Points</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {scoreBreakdown.contributingFactors.map((factor, idx) => (
                  <tr key={idx} className="hover:bg-surface-1/40 transition-colors">
                    <td className="p-2.5">
                      <div className="font-semibold text-ink-primary">{factor.title}</div>
                      <div className="text-3xs font-mono text-ink-muted">{factor.ruleId}</div>
                    </td>
                    <td className="p-2.5">
                      <span className="code-chip uppercase text-3xs font-bold">
                        {factor.severity}
                      </span>
                    </td>
                    <td className="p-2.5 font-mono text-right text-ink-secondary">
                      +{factor.basePoints}
                    </td>
                    <td className="p-2.5 font-mono text-right font-bold text-ink-primary">
                      +{factor.adjustedPoints}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="flex items-center gap-1.5 text-3xs text-ink-muted pt-1">
        <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
        <span>
          Scoring thresholds: Low (0–24) | Moderate (25–49) | High (50–74) | Very High (75–100). Deterministic under engine rule version.
        </span>
      </div>
    </div>
  );
};
