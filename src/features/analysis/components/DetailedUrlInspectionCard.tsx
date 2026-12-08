import React from 'react';
import { DetailedUrlAnalysis } from '@/engine/types';
import { Globe, AlertTriangle, ShieldCheck, Link as LinkIcon } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';

interface DetailedUrlInspectionCardProps {
  urlAnalyses: DetailedUrlAnalysis[];
}

export const DetailedUrlInspectionCard: React.FC<DetailedUrlInspectionCardProps> = ({
  urlAnalyses,
}) => {
  if (!urlAnalyses || urlAnalyses.length === 0) {
    return null;
  }

  return (
    <div className="border border-outline-variant rounded-xl bg-surface-container p-6 sm:p-7 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-outline-variant">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded bg-surface-container-low border border-outline-variant flex items-center justify-center shrink-0">
            <Globe className="h-4.5 w-4.5 text-primary-container" />
          </div>
          <div>
            <h3 className="font-mono font-bold text-base sm:text-lg text-text-primary tracking-tight">
              Static URL Structural &amp; Domain Inspection ({urlAnalyses.length})
            </h3>
            <p className="text-body-sm text-on-surface-variant mt-1 leading-relaxed">
              Analyzed in-memory for lookalike spoofing, ports, and obfuscation. Never automatically visited.
            </p>
          </div>
        </div>

        <span className="code-chip text-3xs font-mono self-start sm:self-auto">
          CLIENT-SIDE PARSER ONLY
        </span>
      </div>

      <div className="space-y-5">
        {urlAnalyses.map((item, idx) => {
          const hasRisk =
            item.isIpAddress ||
            item.isShortener ||
            item.hasAuthSyntax ||
            item.hasExcessiveSubdomains ||
            !!item.suspiciousTld ||
            !!item.lookalikeDetected ||
            !!item.brandInPath;

          return (
            <div
              key={idx}
              className="border border-hairline rounded-lg p-5 sm:p-6 bg-surface-1/30 space-y-4 sm:space-y-5"
            >
              {/* URL Header */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
                <div className="flex items-center gap-2.5 font-mono text-sm sm:text-base text-ink-dark break-all">
                  <LinkIcon className="h-4 w-4 text-cobalt shrink-0" />
                  <span className="font-bold">{item.parsedHostname}</span>
                </div>
                <Badge variant={hasRisk ? 'high' : 'low'} size="sm">
                  {hasRisk ? 'ANOMALIES DETECTED' : 'STANDARD STRUCTURE'}
                </Badge>
              </div>

              {/* Raw Inert Link Box */}
              <div className="bg-canvas border border-hairline rounded-md p-3.5 sm:p-4 font-mono text-xs sm:text-sm text-ink-muted break-all select-all leading-relaxed tracking-wide shadow-inner">
                {item.rawUrl}
              </div>

              {/* Key Attributes Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 text-xs">
                <div className="p-3 sm:p-3.5 rounded-lg bg-surface-1 border border-hairline flex flex-col justify-between">
                  <span className="block text-2xs uppercase tracking-wider text-ink-secondary font-semibold mb-1.5">
                    Protocol
                  </span>
                  <span className="font-mono font-bold text-xs sm:text-sm text-ink-primary uppercase">
                    {item.protocol}
                  </span>
                </div>

                <div className="p-3 sm:p-3.5 rounded-lg bg-surface-1 border border-hairline flex flex-col justify-between">
                  <span className="block text-2xs uppercase tracking-wider text-ink-secondary font-semibold mb-1.5">
                    Web Port
                  </span>
                  <span className="font-mono font-bold text-xs sm:text-sm text-ink-primary">
                    {item.port || (item.protocol === 'https' ? '443 (default)' : '80 (default)')}
                  </span>
                </div>

                <div className="p-3 sm:p-3.5 rounded-lg bg-surface-1 border border-hairline flex flex-col justify-between">
                  <span className="block text-2xs uppercase tracking-wider text-ink-secondary font-semibold mb-1.5">
                    Host Classification
                  </span>
                  <span className="font-mono font-bold text-xs sm:text-sm text-ink-primary">
                    {item.isIpAddress ? 'Raw IPv4' : 'Named Domain'}
                  </span>
                </div>

                <div className="p-3 sm:p-3.5 rounded-lg bg-surface-1 border border-hairline flex flex-col justify-between">
                  <span className="block text-2xs uppercase tracking-wider text-ink-secondary font-semibold mb-1.5">
                    Top-Level Domain
                  </span>
                  <span className="font-mono font-bold text-xs sm:text-sm text-ink-primary">
                    {item.suspiciousTld ? `.${item.suspiciousTld} (High-Risk)` : 'Standard'}
                  </span>
                </div>
              </div>

              {/* Brand in Path Alert (Test F) */}
              {item.brandInPath && (
                <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-200 text-xs sm:text-sm space-y-1.5 leading-relaxed">
                  <div className="flex items-center gap-2 font-bold">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    <span>Brand Name in URL Path (Misdirection Pattern)</span>
                  </div>
                  <p className="leading-relaxed pl-6">
                    The brand "{item.brandInPath.brand.toUpperCase()}" appears in the URL path, but the actual hosting domain is "{item.parsedHostname}". Scammers commonly use free cloud/hosting paths to masquerade as trusted entities.
                  </p>
                </div>
              )}

              {/* Lookalike Domain Alert (Test E) */}
              {item.lookalikeDetected && (
                <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/30 text-red-800 dark:text-red-200 text-xs sm:text-sm space-y-1.5 leading-relaxed">
                  <div className="flex items-center gap-2 font-bold">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    <span>Potential Lookalike-Domain Pattern Detected</span>
                  </div>
                  <p className="leading-relaxed pl-6">
                    {item.lookalikeDetected.explanation}. Official service operates at "{item.lookalikeDetected.official}".
                  </p>
                </div>
              )}

              {/* Structural Findings List */}
              {item.structuralFindings.length > 0 && (
                <div className="pt-2 sm:pt-3 space-y-3">
                  <span className="text-xs uppercase tracking-wider text-ink-secondary font-bold block">
                    Structural Diagnostics
                  </span>
                  <ul className="space-y-2.5 sm:space-y-3">
                    {item.structuralFindings.map((finding, fIdx) => (
                      <li
                        key={fIdx}
                        className="text-xs sm:text-sm text-ink-muted flex items-start gap-2.5 leading-relaxed"
                      >
                        <span className="text-cobalt mt-0.5 shrink-0 font-bold">•</span>
                        <span className="leading-relaxed">{finding}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex items-center gap-2.5 text-xs text-ink-muted pt-3 border-t border-hairline/80 leading-relaxed">
        <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
        <span className="leading-relaxed">
          Passive URL inspection evaluates submitted web addresses locally as inert text without connecting to the destination. Optional Website Content Inspection is triggered only on explicit user action.
        </span>
      </div>
    </div>
  );
};
