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
    <div className="border border-hairline rounded-lg bg-canvas p-5 space-y-4 shadow-flat">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-hairline">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-full bg-surface-1 border border-hairline flex items-center justify-center shrink-0">
            <Globe className="h-4 w-4 text-cobalt" />
          </div>
          <div>
            <h3 className="font-bold text-sm sm:text-base text-ink-primary">
              Static URL Structural & Domain Inspection ({urlAnalyses.length})
            </h3>
            <p className="text-xs text-ink-muted">
              Analyzed in-memory for lookalike spoofing, ports, and obfuscation. Never automatically visited.
            </p>
          </div>
        </div>

        <span className="code-chip text-3xs font-mono">
          CLIENT-SIDE PARSER ONLY
        </span>
      </div>

      <div className="space-y-4">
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
              className="border border-hairline rounded-lg p-4 bg-surface-1/30 space-y-3"
            >
              {/* URL Header */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div className="flex items-center gap-2 font-mono text-xs sm:text-sm text-ink-dark break-all">
                  <LinkIcon className="h-3.5 w-3.5 text-cobalt shrink-0" />
                  <span className="font-bold">{item.parsedHostname}</span>
                </div>
                <Badge variant={hasRisk ? 'high' : 'low'} size="sm">
                  {hasRisk ? 'ANOMALIES DETECTED' : 'STANDARD STRUCTURE'}
                </Badge>
              </div>

              {/* Raw Inert Link Box */}
              <div className="bg-canvas border border-hairline rounded p-2.5 font-mono text-2xs sm:text-xs text-ink-muted break-all select-all">
                {item.rawUrl}
              </div>

              {/* Key Attributes Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                <div className="p-2 rounded bg-surface-1 border border-hairline">
                  <span className="block text-3xs text-ink-muted uppercase">Protocol</span>
                  <span className="font-mono font-bold text-ink-primary uppercase">
                    {item.protocol}
                  </span>
                </div>

                <div className="p-2 rounded bg-surface-1 border border-hairline">
                  <span className="block text-3xs text-ink-muted uppercase">Web Port</span>
                  <span className="font-mono font-bold text-ink-primary">
                    {item.port || (item.protocol === 'https' ? '443 (default)' : '80 (default)')}
                  </span>
                </div>

                <div className="p-2 rounded bg-surface-1 border border-hairline">
                  <span className="block text-3xs text-ink-muted uppercase">Host Classification</span>
                  <span className="font-mono font-bold text-ink-primary">
                    {item.isIpAddress ? 'Raw IPv4' : 'Named Domain'}
                  </span>
                </div>

                <div className="p-2 rounded bg-surface-1 border border-hairline">
                  <span className="block text-3xs text-ink-muted uppercase">Top-Level Domain</span>
                  <span className="font-mono font-bold text-ink-primary">
                    {item.suspiciousTld ? `.${item.suspiciousTld} (High-Risk)` : 'Standard'}
                  </span>
                </div>
              </div>

              {/* Brand in Path Alert (Test F) */}
              {item.brandInPath && (
                <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-200 text-xs space-y-1">
                  <div className="flex items-center gap-1.5 font-bold">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Brand Name in URL Path (Misdirection Pattern)
                  </div>
                  <p className="leading-relaxed">
                    The brand "{item.brandInPath.brand.toUpperCase()}" appears in the URL path, but the actual hosting domain is "{item.parsedHostname}". Scammers commonly use free cloud/hosting paths to masquerade as trusted entities.
                  </p>
                </div>
              )}

              {/* Lookalike Domain Alert (Test E) */}
              {item.lookalikeDetected && (
                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-800 dark:text-red-200 text-xs space-y-1">
                  <div className="flex items-center gap-1.5 font-bold">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Potential Lookalike-Domain Pattern Detected
                  </div>
                  <p className="leading-relaxed">
                    {item.lookalikeDetected.explanation}. Official service operates at "{item.lookalikeDetected.official}".
                  </p>
                </div>
              )}

              {/* Structural Findings List */}
              {item.structuralFindings.length > 0 && (
                <div className="space-y-1">
                  <span className="text-3xs uppercase tracking-wider text-ink-muted font-bold block">
                    Structural Diagnostics
                  </span>
                  <ul className="space-y-1">
                    {item.structuralFindings.map((finding, fIdx) => (
                      <li key={fIdx} className="text-xs text-ink-muted flex items-start gap-1.5">
                        <span className="text-ink-faint">•</span>
                        <span>{finding}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex items-center gap-1.5 text-3xs text-ink-muted pt-1">
        <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
        <span>
          CyberShield treats all submitted web addresses as inert text. Never clicks or dispatches HTTP requests.
        </span>
      </div>
    </div>
  );
};
