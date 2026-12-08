import React, { useState } from 'react';
import { WebsiteContentAnalysisResult } from '@/engine/types';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import {
  Globe,
  ShieldAlert,
  ShieldCheck,
  FileText,
  ExternalLink,
  Lock,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Loader2,
  FormInput,
} from 'lucide-react';

interface WebsiteContentPreviewProps {
  websiteContentResult: WebsiteContentAnalysisResult;
  onRequestInspection?: () => void;
  isInspecting?: boolean;
}

const VISIBLE_TEXT_PREVIEW_LIMIT = 600;
const PARAGRAPHS_PREVIEW_LIMIT = 3;

export const WebsiteContentPreview: React.FC<WebsiteContentPreviewProps> = ({
  websiteContentResult,
  onRequestInspection,
  isInspecting = false,
}) => {
  const [isVisibleTextExpanded, setIsVisibleTextExpanded] = useState(false);
  const [isParagraphsExpanded, setIsParagraphsExpanded] = useState(false);
  const [isLinksExpanded, setIsLinksExpanded] = useState(false);

  const { status, extraction, errorMessage, errorCode } = websiteContentResult;

  const statusBadgeConfig: Record<
    WebsiteContentAnalysisResult['status'],
    { label: string; variant: 'outline' | 'cobalt' | 'low' | 'moderate' | 'high' | 'critical' }
  > = {
    not_requested: { label: 'NOT REQUESTED', variant: 'outline' },
    pending: { label: 'RETRIEVING SNAPSHOT...', variant: 'cobalt' },
    completed: { label: 'COMPLETED', variant: 'low' },
    partially_completed: { label: 'PARTIALLY COMPLETED', variant: 'moderate' },
    failed: { label: 'RETRIEVAL FAILED', variant: 'high' },
    blocked_by_policy: { label: 'BLOCKED BY SECURITY POLICY', variant: 'critical' },
  };

  const currentStatusBadge = statusBadgeConfig[status];

  if (status === 'pending' || isInspecting) {
    return (
      <div className="border border-outline-variant rounded-xl bg-surface-container p-6 sm:p-8 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Loader2 className="h-5 w-5 animate-spin text-primary-container shrink-0" />
            <div>
              <h3 className="font-mono font-bold text-base text-text-primary">
                Retrieving Safe Public Webpage Snapshot...
              </h3>
              <p className="text-body-sm text-on-surface-variant mt-0.5">
                Validating DNS, enforcing SSRF restrictions, and parsing static HTML without executing scripts.
              </p>
            </div>
          </div>
          <Badge variant="cobalt" size="sm">PENDING</Badge>
        </div>
      </div>
    );
  }

  if (status === 'not_requested') {
    return (
      <div className="border border-outline-variant rounded-xl bg-surface-container p-6 sm:p-7 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded bg-surface-container-low border border-outline-variant flex items-center justify-center shrink-0">
              <Globe className="h-4 w-4 text-on-surface-variant" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-bold text-base text-ink-primary">Website Content Inspection</h3>
                <Badge variant={currentStatusBadge.variant} size="sm">
                  {currentStatusBadge.label}
                </Badge>
              </div>
              <p className="text-xs text-ink-muted mt-1 leading-relaxed">
                Passive URL structure analysis completed without contacting the target server. Website content retrieval is optional and only runs when you explicitly request it.
              </p>
            </div>
          </div>

          {onRequestInspection && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onRequestInspection}
              className="shrink-0 min-h-[44px]"
            >
              <Globe className="h-4 w-4" />
              INSPECT WEBSITE
            </Button>
          )}
        </div>

        <Alert variant="info" title="Controlled Retrieval Safety Disclosure">
          Requesting Website Inspection fetches only the public static HTML response through a security-restricted Supabase Edge Function. Scripts are never executed and forms are never submitted.
        </Alert>
      </div>
    );
  }

  if (status === 'failed' || status === 'blocked_by_policy') {
    return (
      <div className="border border-hairline rounded-lg bg-canvas p-6 sm:p-7 space-y-4 shadow-flat">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-hairline">
          <div className="flex items-center gap-2.5 flex-wrap">
            <ShieldAlert className="h-5 w-5 text-amber-500 shrink-0" />
            <h3 className="font-bold text-base text-ink-primary">
              Website Content Inspection Status
            </h3>
            <Badge variant={currentStatusBadge.variant} size="sm">
              {currentStatusBadge.label}
            </Badge>
          </div>
          {errorCode && <span className="code-chip text-3xs">{errorCode}</span>}
        </div>

        <Alert
          variant={status === 'blocked_by_policy' ? 'warning' : 'info'}
          title={
            status === 'blocked_by_policy'
              ? 'Retrieval Blocked by Security Policy'
              : 'Website Content Could Not Be Retrieved'
          }
        >
          {errorMessage ||
            'Target website content could not be retrieved safely. Your passive URL structural assessment remains fully valid and unaffected.'}
        </Alert>

        <p className="text-xs text-ink-muted leading-relaxed">
          Note: A blocked or failed website retrieval does <strong>not</strong> indicate that a website is automatically malicious or safe — it reflects network availability or SSRF security policy boundaries.
        </p>

        {onRequestInspection && status === 'failed' && (
          <Button type="button" variant="outline" size="sm" onClick={onRequestInspection} className="min-h-[44px]">
            <Globe className="h-4 w-4" />
            Retry Website Inspection
          </Button>
        )}
      </div>
    );
  }

  const metadata = extraction?.metadata;
  const content = extraction?.content;
  const forms = extraction?.forms || [];
  const links = extraction?.links || [];
  const suspiciousLinks = links.filter((l) => l.suspiciousFlags.length > 0);
  const externalLinks = links.filter((l) => l.isExternal);

  const visibleText = content?.mainVisibleText || '';
  const shouldTruncateVisibleText = visibleText.length > VISIBLE_TEXT_PREVIEW_LIMIT;
  const displayedVisibleText =
    shouldTruncateVisibleText && !isVisibleTextExpanded
      ? `${visibleText.slice(0, VISIBLE_TEXT_PREVIEW_LIMIT)}...`
      : visibleText;

  const paragraphs = content?.paragraphs || [];
  const displayedParagraphs = isParagraphsExpanded
    ? paragraphs
    : paragraphs.slice(0, PARAGRAPHS_PREVIEW_LIMIT);

  const displayedLinks = isLinksExpanded ? links.slice(0, 40) : links.slice(0, 10);

  return (
    <div className="space-y-6">
      {/* Section 1 — Website Information */}
      <div className="border border-outline-variant rounded-xl bg-surface-container p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-outline-variant">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded bg-surface-container-low border border-outline-variant flex items-center justify-center shrink-0">
              <Globe className="h-4 w-4 text-primary-container" />
            </div>
            <div>
              <h3 className="font-bold text-base text-ink-primary">
                1. Website Retrieval Metadata
              </h3>
              <p className="text-xs text-ink-muted">
                Static HTTP response characteristics recorded without executing scripts
              </p>
            </div>
          </div>

          <Badge variant={currentStatusBadge.variant} size="sm">
            {currentStatusBadge.label}
          </Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-lg bg-surface-1 border border-hairline space-y-1">
            <span className="block text-2xs uppercase tracking-wider text-ink-secondary font-semibold">
              Page Title
            </span>
            <span className="font-semibold text-ink-primary break-words block">
              {metadata?.title || '(No <title> declared)'}
            </span>
          </div>

          <div className="p-3 rounded-lg bg-surface-1 border border-hairline space-y-1">
            <span className="block text-2xs uppercase tracking-wider text-ink-secondary font-semibold">
              Retrieved Domain
            </span>
            <span className="font-mono font-bold text-ink-primary break-all block">
              {extraction?.domain || 'N/A'}
            </span>
          </div>

          <div className="p-3 rounded-lg bg-surface-1 border border-hairline space-y-1">
            <span className="block text-2xs uppercase tracking-wider text-ink-secondary font-semibold">
              HTTP Response / MIME
            </span>
            <span className="font-mono font-bold text-ink-primary block">
              HTTP {metadata?.httpStatus ?? '—'} · {metadata?.contentType || 'text/html'}
            </span>
          </div>

          <div className="sm:col-span-2 p-3 rounded-lg bg-surface-1 border border-hairline space-y-1">
            <span className="block text-2xs uppercase tracking-wider text-ink-secondary font-semibold">
              Final Resolved URL (Inert Text)
            </span>
            <span className="font-mono text-ink-primary break-all block select-all">
              {metadata?.finalUrl || extraction?.normalizedUrl || 'N/A'}
            </span>
          </div>

          <div className="p-3 rounded-lg bg-surface-1 border border-hairline space-y-1">
            <span className="block text-2xs uppercase tracking-wider text-ink-secondary font-semibold">
              Retrieval Timestamp
            </span>
            <span className="font-mono text-ink-primary block">
              {metadata?.retrievedAt ? new Date(metadata.retrievedAt).toLocaleString() : 'N/A'}
            </span>
          </div>
        </div>

        {metadata?.redirectChain && metadata.redirectChain.length > 1 && (
          <div className="p-3 rounded-lg bg-surface-1/40 border border-hairline text-xs space-y-1">
            <span className="text-2xs uppercase font-bold text-ink-secondary tracking-wider block">
              Validated Redirect Hops ({metadata.redirectChain.length - 1})
            </span>
            <div className="font-mono text-2xs text-ink-muted break-all space-y-0.5">
              {metadata.redirectChain.map((hopUrl, idx) => (
                <div key={hopUrl + idx}>
                  {idx + 1}. {hopUrl}
                </div>
              ))}
            </div>
          </div>
        )}

        {metadata?.transportSecurityNote && (
          <div className="flex items-start gap-2 text-xs text-ink-muted pt-1">
            <ShieldCheck className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
            <span>{metadata.transportSecurityNote}</span>
          </div>
        )}

        {extraction?.partialWarnings && extraction.partialWarnings.length > 0 && (
          <Alert variant="warning" title="Partial Snapshot Notice">
            {extraction.partialWarnings.join(' ')}
          </Alert>
        )}
      </div>

      {/* Section 2 — Extracted Page Content */}
      <div className="border border-outline-variant rounded-xl bg-surface-container p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-outline-variant">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded bg-surface-container-low border border-outline-variant flex items-center justify-center shrink-0">
              <FileText className="h-4 w-4 text-primary-container" />
            </div>
            <div>
              <h3 className="font-bold text-base text-ink-primary">
                2. Extracted Webpage Content Preview
              </h3>
              <p className="text-xs text-ink-muted">
                Untrusted remote page text displayed as strictly escaped plain text
              </p>
            </div>
          </div>

          <Badge variant="outline" size="sm">
            UNTRUSTED STATIC SNAPSHOT
          </Badge>
        </div>

        {metadata?.metaDescription && (
          <div className="space-y-1">
            <span className="text-2xs uppercase font-bold text-ink-secondary tracking-wider block">
              Meta Description
            </span>
            <p className="p-3 rounded-lg bg-surface-1/50 border border-hairline text-xs text-ink-primary leading-relaxed break-words">
              {metadata.metaDescription}
            </p>
          </div>
        )}

        {/* Headings */}
        {content?.headings && content.headings.length > 0 && (
          <div className="space-y-2">
            <span className="text-2xs uppercase font-bold text-ink-secondary tracking-wider block">
              Extracted Headings ({content.headings.length})
            </span>
            <ul className="space-y-1.5 bg-surface-1/40 border border-hairline rounded-lg p-3">
              {content.headings.slice(0, 12).map((heading, idx) => (
                <li key={`${heading}-${idx}`} className="text-xs text-ink-primary font-medium break-words">
                  • {heading}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Main Visible Text with Expand/Collapse */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-2xs uppercase font-bold text-ink-secondary tracking-wider">
              Main Visible Page Text ({visibleText.length.toLocaleString()} chars)
            </span>
            {content?.truncated && (
              <span className="text-3xs font-mono text-ink-muted">Truncated to safety cap</span>
            )}
          </div>

          <div
            data-testid="extracted-visible-text"
            className="p-3.5 rounded-lg bg-surface-1 border border-hairline font-mono text-xs text-ink-primary leading-relaxed whitespace-pre-wrap break-words"
          >
            {displayedVisibleText || '(No visible text content extracted from static HTML.)'}
          </div>

          {shouldTruncateVisibleText && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsVisibleTextExpanded((prev) => !prev)}
              className="text-xs text-cobalt min-h-[36px]"
            >
              {isVisibleTextExpanded ? (
                <>
                  <ChevronUp className="h-3.5 w-3.5" />
                  <span>Collapse Extracted Text</span>
                </>
              ) : (
                <>
                  <ChevronDown className="h-3.5 w-3.5" />
                  <span>Expand Full Extracted Text</span>
                </>
              )}
            </Button>
          )}
        </div>

        {/* Relevant Paragraphs */}
        {paragraphs.length > 0 && (
          <div className="space-y-2">
            <span className="text-2xs uppercase font-bold text-ink-secondary tracking-wider block">
              Extracted Paragraphs ({paragraphs.length})
            </span>
            <div className="space-y-2">
              {displayedParagraphs.map((para, idx) => (
                <p
                  key={`para-${idx}`}
                  className="p-2.5 rounded border border-hairline bg-surface-1/30 text-xs text-ink-muted leading-relaxed break-words"
                >
                  {para}
                </p>
              ))}
            </div>
            {paragraphs.length > PARAGRAPHS_PREVIEW_LIMIT && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setIsParagraphsExpanded((prev) => !prev)}
                className="text-xs text-cobalt"
              >
                {isParagraphsExpanded
                  ? 'Show Fewer Paragraphs'
                  : `Show All ${paragraphs.length} Paragraphs`}
              </Button>
            )}
          </div>
        )}

        {/* Button Labels (Strictly Non-Interactive Display) */}
        {content?.buttonTexts && content.buttonTexts.length > 0 && (
          <div className="space-y-2">
            <span className="text-2xs uppercase font-bold text-ink-secondary tracking-wider block">
              Extracted Action / Button Labels (Non-Interactive Preview)
            </span>
            <div className="flex flex-wrap gap-2">
              {content.buttonTexts.map((btnText, idx) => (
                <span key={`btn-lbl-${idx}`} className="code-chip text-2xs">
                  {btnText}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="flex items-center gap-2 text-2xs text-ink-muted pt-2 border-t border-hairline/80">
          <Lock className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
          <span>{content?.extractionNotice}</span>
        </div>
      </div>

      {/* Section 3 — Forms & Links Safe Summary */}
      <div className="border border-outline-variant rounded-xl bg-surface-container p-5 sm:p-6 space-y-5">
        <div className="flex items-center gap-2.5 pb-3 border-b border-outline-variant">
          <div className="h-8 w-8 rounded bg-surface-container-low border border-outline-variant flex items-center justify-center shrink-0">
            <FormInput className="h-4 w-4 text-primary-container" />
          </div>
          <div>
            <h3 className="font-bold text-base text-ink-primary">
              3. Detected Forms & Extracted Links (Read-Only Summary)
            </h3>
            <p className="text-xs text-ink-muted">
              Rendered safely as passive inspection telemetry — forms and links are never interactive or executed
            </p>
          </div>
        </div>

        {/* Summary Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div className="p-3 rounded-lg bg-surface-1 border border-hairline">
            <span className="block text-2xs uppercase text-ink-secondary font-bold">Forms</span>
            <span className="text-xl font-mono font-extrabold text-ink-primary">
              {forms.length}
            </span>
          </div>
          <div className="p-3 rounded-lg bg-surface-1 border border-hairline">
            <span className="block text-2xs uppercase text-ink-secondary font-bold">
              Password Fields
            </span>
            <span className="text-xl font-mono font-extrabold text-ink-primary">
              {extraction?.passwordFieldCount ?? 0}
            </span>
          </div>
          <div className="p-3 rounded-lg bg-surface-1 border border-hairline">
            <span className="block text-2xs uppercase text-ink-secondary font-bold">
              Sensitive Inputs
            </span>
            <span className="text-xl font-mono font-extrabold text-ink-primary">
              {extraction?.sensitiveFieldCount ?? 0}
            </span>
          </div>
          <div className="p-3 rounded-lg bg-surface-1 border border-hairline">
            <span className="block text-2xs uppercase text-ink-secondary font-bold">
              External Links
            </span>
            <span className="text-xl font-mono font-extrabold text-ink-primary">
              {extraction?.externalLinkCount ?? externalLinks.length}
            </span>
          </div>
        </div>

        {/* Forms Summary Table */}
        {forms.length > 0 && (
          <div className="space-y-2.5">
            <span className="text-2xs uppercase font-bold text-ink-secondary tracking-wider block">
              Form Control Inventory
            </span>
            <div className="space-y-2.5">
              {forms.map((form, idx) => (
                <div
                  key={`form-sum-${idx}`}
                  className="p-3.5 rounded-lg bg-surface-1/50 border border-hairline space-y-2 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono font-bold text-ink-primary">
                      Form #{idx + 1} · Method: {form.method}
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {form.hasPasswordField && <Badge variant="moderate" size="sm">Password Field</Badge>}
                      {form.isCrossOriginAction && (
                        <Badge variant="critical" size="sm">Cross-Origin Target</Badge>
                      )}
                    </div>
                  </div>
                  <div className="font-mono text-2xs text-ink-muted break-all">
                    Action Target: {form.action || '(Current page origin)'}
                  </div>
                  {form.inputs.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {form.inputs.map((inp, inpIdx) => (
                        <span key={`inp-${inpIdx}`} className="code-chip text-3xs">
                          {inp.type}
                          {inp.name ? `:${inp.name}` : ''}
                          {inp.isSensitive ? ' [sensitive]' : ''}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Suspicious Links Callout & Inventory */}
        {suspiciousLinks.length > 0 && (
          <div className="p-3.5 rounded-lg bg-amber-500/10 border border-amber-500/30 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-700 dark:text-amber-300">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>Flagged Link Destinations ({suspiciousLinks.length})</span>
            </div>
            <ul className="space-y-1.5 text-xs">
              {suspiciousLinks.slice(0, 8).map((sl, idx) => (
                <li key={`susp-link-${idx}`} className="font-mono text-2xs break-all text-ink-primary">
                  • [{sl.suspiciousFlags.join(', ')}] {sl.resolvedUrl || sl.href}
                </li>
              ))}
            </ul>
          </div>
        )}

        {links.length > 0 && (
          <div className="space-y-2">
            <span className="text-2xs uppercase font-bold text-ink-secondary tracking-wider block">
              Extracted Links Sample ({links.length} total, Read-Only)
            </span>
            <div className="border border-hairline rounded-lg overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-surface-1 border-b border-hairline text-ink-secondary">
                  <tr>
                    <th className="p-2.5">Anchor Text</th>
                    <th className="p-2.5">Scope</th>
                    <th className="p-2.5">Destination (Inert)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline">
                  {displayedLinks.map((lnk, idx) => (
                    <tr key={`lnk-${idx}`} className="hover:bg-surface-1/30">
                      <td className="p-2.5 text-ink-primary max-w-[180px] truncate">{lnk.text}</td>
                      <td className="p-2.5 whitespace-nowrap">
                        <Badge variant={lnk.isExternal ? 'cobalt' : 'outline'} size="sm">
                          {lnk.isExternal ? 'External' : lnk.isRelative ? 'Relative' : 'Internal'}
                        </Badge>
                      </td>
                      <td className="p-2.5 font-mono text-2xs text-ink-muted break-all">
                        <span className="inline-flex items-center gap-1">
                          <ExternalLink className="h-3 w-3 shrink-0 opacity-60" />
                          <span>{lnk.resolvedUrl || lnk.href}</span>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {links.length > 10 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setIsLinksExpanded((prev) => !prev)}
                className="text-xs text-cobalt"
              >
                {isLinksExpanded ? 'Show Fewer Links' : `Show More Links (${Math.min(links.length, 40)} of ${links.length})`}
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
