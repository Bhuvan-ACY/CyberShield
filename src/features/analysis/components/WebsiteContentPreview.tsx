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
  Pencil,
} from 'lucide-react';

interface WebsiteContentPreviewProps {
  websiteContentResult: WebsiteContentAnalysisResult;
  onRequestInspection?: () => void;
  onEditUrl?: () => void;
  isInspecting?: boolean;
  hideStatusBadge?: boolean;
}

const VISIBLE_TEXT_PREVIEW_LIMIT = 600;
const PARAGRAPHS_PREVIEW_LIMIT = 3;

function formatPolicyErrorMessage(errorMessage?: string, errorCode?: string): string {
  if (
    errorCode === 'INVALID_URL' &&
    errorMessage &&
    (errorMessage.includes('@ syntax') || errorMessage.includes('Embedded credentials'))
  ) {
    return 'The inspection service rejected this URL. Check that it has a hostname and no embedded username or password.';
  }
  return (
    errorMessage ||
    'The inspection service rejected this URL. Check that it is a valid public HTTP or HTTPS address.'
  );
}

export const WebsiteContentPreview: React.FC<WebsiteContentPreviewProps> = ({
  websiteContentResult,
  onRequestInspection,
  onEditUrl,
  isInspecting = false,
  hideStatusBadge = false,
}) => {
  const [isVisibleTextExpanded, setIsVisibleTextExpanded] = useState(false);
  const [isParagraphsExpanded, setIsParagraphsExpanded] = useState(false);
  const [isLinksExpanded, setIsLinksExpanded] = useState(false);

  const { status, extraction, errorMessage, errorCode, contentScore } = websiteContentResult;

  const statusBadgeConfig: Record<
    WebsiteContentAnalysisResult['status'],
    { label: string; variant: 'outline' | 'cobalt' | 'low' | 'moderate' | 'high' | 'critical' }
  > = {
    not_requested: { label: 'NOT REQUESTED', variant: 'outline' },
    pending: { label: 'PENDING', variant: 'cobalt' },
    completed: { label: 'COMPLETED', variant: 'low' },
    partially_completed: { label: 'PARTIALLY COMPLETED', variant: 'moderate' },
    failed: { label: 'CONTENT UNAVAILABLE', variant: 'high' },
    blocked_by_policy: { label: 'INPUT REJECTED', variant: 'critical' },
  };

  const currentStatusBadge = statusBadgeConfig[status];
  const isScored = typeof contentScore === 'number' && !Number.isNaN(contentScore);

  if (status === 'pending' || isInspecting) {
    return (
      <div className="border border-outline-variant rounded-none bg-surface-container p-6 sm:p-8 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Loader2 className="h-5 w-5 animate-spin text-primary shrink-0" />
            <div>
              <h3 className="font-sans font-medium text-title-md text-text-primary">
                Inspecting website…
              </h3>
              <p className="text-body-sm text-on-surface-variant mt-0.5">
                Validating destination, enforcing security policy, and extracting plain text without running scripts.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {!hideStatusBadge && (
              <Badge variant="cobalt" size="sm">PENDING</Badge>
            )}
            <Button type="button" variant="outline" size="sm" disabled className="min-h-[38px]">
              Inspecting website…
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (status === 'not_requested') {
    return (
      <div className="border border-outline-variant rounded-none bg-surface-container p-6 sm:p-7 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded bg-surface-container-low border border-outline-variant flex items-center justify-center shrink-0">
              <Globe className="h-4 w-4 text-on-surface-variant" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-sans font-medium text-title-md text-text-primary">Website Content Preview</h3>
                {!hideStatusBadge && (
                  <Badge variant={currentStatusBadge.variant} size="sm">
                    {currentStatusBadge.label}
                  </Badge>
                )}
                <Badge variant="outline" size="sm">Not scored</Badge>
              </div>
              <p className="text-body-sm text-on-surface-variant mt-1 leading-relaxed">
                Website content has not been inspected.
              </p>
            </div>
          </div>

          {onRequestInspection && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isInspecting}
              onClick={onRequestInspection}
              className="shrink-0 min-h-[44px]"
            >
              <Globe className="h-4 w-4" />
              INSPECT WEBSITE
            </Button>
          )}
        </div>

        <Alert variant="info" title="Controlled Retrieval Notice">
          URL analysis runs offline. Website inspection is optional and previews extracted text only.
        </Alert>
      </div>
    );
  }

  if (status === 'blocked_by_policy') {
    const actionableReason = formatPolicyErrorMessage(errorMessage, errorCode);
    return (
      <div className="border border-outline-variant rounded-none bg-surface-container p-6 sm:p-7 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-outline-variant">
          <div className="flex items-center gap-2.5 flex-wrap">
            <ShieldAlert className="h-5 w-5 text-error shrink-0" />
            <h3 className="font-sans font-medium text-title-md text-text-primary">
              Website Content Preview
            </h3>
            {!hideStatusBadge && (
              <Badge variant="critical" size="sm">
                INPUT REJECTED
              </Badge>
            )}
            <Badge variant="outline" size="sm">Not scored</Badge>
          </div>
          {errorCode && <span className="code-chip text-3xs">{errorCode}</span>}
        </div>

        <Alert variant="warning" title="URL Rejected by Inspection Policy">
          {actionableReason}
        </Alert>

        <p className="text-body-sm text-on-surface-variant leading-relaxed">
          Your passive URL structure analysis remains valid and unaffected. Edit the URL if you want to inspect a different address.
        </p>

        {onEditUrl && (
          <Button type="button" variant="outline" size="sm" onClick={onEditUrl} className="min-h-[44px]">
            <Pencil className="h-4 w-4" />
            Edit URL
          </Button>
        )}
      </div>
    );
  }

  if (status === 'failed') {
    return (
      <div className="border border-outline-variant rounded-none bg-surface-container p-6 sm:p-7 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-outline-variant">
          <div className="flex items-center gap-2.5 flex-wrap">
            <ShieldAlert className="h-5 w-5 text-primary shrink-0" />
            <h3 className="font-sans font-medium text-title-md text-text-primary">
              Content unavailable
            </h3>
            {!hideStatusBadge && (
              <Badge variant={currentStatusBadge.variant} size="sm">
                {currentStatusBadge.label}
              </Badge>
            )}
            <Badge variant="outline" size="sm">Not scored</Badge>
          </div>
          {errorCode && <span className="code-chip text-3xs">{errorCode}</span>}
        </div>

        <Alert variant="info" title="Content unavailable">
          {errorMessage ||
            'Target website content could not be retrieved. Your passive URL structural assessment remains valid and unaffected.'}
        </Alert>

        <p className="text-body-sm text-on-surface-variant leading-relaxed">
          Note: Missing or failed content retrieval does <strong>not</strong> mean a site is malicious or safe, and no points were added to the score.
        </p>

        <div className="flex flex-wrap gap-2.5">
          {onRequestInspection && errorCode !== 'AUTH_REQUIRED' && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isInspecting}
              onClick={onRequestInspection}
              className="min-h-[44px]"
            >
              <Globe className="h-4 w-4" />
              Retry Website Inspection
            </Button>
          )}
          {onEditUrl && (
            <Button type="button" variant="ghost" size="sm" onClick={onEditUrl} className="min-h-[44px]">
              <Pencil className="h-4 w-4" />
              Edit URL
            </Button>
          )}
        </div>
      </div>
    );
  }

  const metadata = extraction?.metadata;
  const content = extraction?.content;
  const forms = extraction?.forms || [];
  const links = extraction?.links || [];
  const suspiciousLinks = links.filter((l) => l.suspiciousFlags.length > 0);
  const externalLinks = links.filter((l) => l.isExternal);

  const visibleText = (content?.mainVisibleText || '').trim();
  const hasVisibleText = visibleText.length > 0;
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
      <div className="border border-outline-variant rounded-none bg-surface-container p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-outline-variant">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded bg-surface-container-low border border-outline-variant flex items-center justify-center shrink-0">
              <Globe className="h-4 w-4 text-primary" />
            </div>
            <div>
              <h3 className="font-sans font-medium text-title-md text-text-primary">
                Website Content Preview
              </h3>
              <p className="text-body-sm text-on-surface-variant">
                Static response details retrieved without executing scripts or submitting forms
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {!hideStatusBadge && (
              <Badge variant={currentStatusBadge.variant} size="sm">
                {currentStatusBadge.label}
              </Badge>
            )}
            <Badge variant={isScored ? 'surface' : 'outline'} size="sm">
              {isScored ? `Content Score: ${contentScore}/100` : 'Not scored'}
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          {metadata?.title && (
            <div className="p-3 rounded-none bg-surface-container-low border border-outline-variant space-y-1">
              <span className="block text-mono-sm uppercase tracking-[0.12em] text-on-surface-variant font-mono">
                Page Title
              </span>
              <span className="font-medium text-on-surface break-words block">
                {metadata.title}
              </span>
            </div>
          )}

          {extraction?.submittedUrl && (
            <div className="p-3 rounded-none bg-surface-container-low border border-outline-variant space-y-1">
              <span className="block text-mono-sm uppercase tracking-[0.12em] text-on-surface-variant font-mono">
                Submitted URL
              </span>
              <span className="font-mono text-on-surface break-all block select-all">
                {extraction.submittedUrl}
              </span>
            </div>
          )}

          <div className="p-3 rounded-none bg-surface-container-low border border-outline-variant space-y-1">
            <span className="block text-mono-sm uppercase tracking-[0.12em] text-on-surface-variant font-mono">
              HTTP Status &amp; Type
            </span>
            <span className="font-mono font-semibold text-on-surface block">
              HTTP {metadata?.httpStatus ?? '—'} · {metadata?.contentType || 'text/html'}
            </span>
          </div>

          {(metadata?.finalUrl || extraction?.normalizedUrl) && (
            <div className="sm:col-span-2 p-3 rounded-none bg-surface-container-low border border-outline-variant space-y-1">
              <span className="block text-mono-sm uppercase tracking-[0.12em] text-on-surface-variant font-mono">
                Final URL (Inert Text)
              </span>
              <span className="font-mono text-on-surface break-all block select-all">
                {metadata?.finalUrl || extraction?.normalizedUrl}
              </span>
            </div>
          )}

          {metadata?.retrievedAt && (
            <div className="p-3 rounded-none bg-surface-container-low border border-outline-variant space-y-1">
              <span className="block text-mono-sm uppercase tracking-[0.12em] text-on-surface-variant font-mono">
                Retrieval Timestamp
              </span>
              <span className="font-mono text-on-surface block">
                {new Date(metadata.retrievedAt).toLocaleString()}
              </span>
            </div>
          )}
        </div>

        {metadata?.redirectChain && metadata.redirectChain.length > 1 && (
          <div className="p-3 rounded-none bg-surface-container-low border border-outline-variant text-xs space-y-1">
            <span className="text-mono-sm uppercase font-mono text-on-surface-variant tracking-[0.12em] block">
              Validated Redirect Hops ({metadata.redirectChain.length - 1})
            </span>
            <div className="font-mono text-2xs text-on-surface-variant break-all space-y-0.5">
              {metadata.redirectChain.map((hopUrl, idx) => (
                <div key={hopUrl + idx}>
                  {idx + 1}. {hopUrl}
                </div>
              ))}
            </div>
          </div>
        )}

        {metadata?.transportSecurityNote && (
          <div className="flex items-start gap-2 text-body-sm text-on-surface-variant pt-1">
            <ShieldCheck className="h-4 w-4 text-emerald-tessel shrink-0 mt-0.5" />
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
      <div className="border border-outline-variant rounded-none bg-surface-container p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-outline-variant">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded bg-surface-container-low border border-outline-variant flex items-center justify-center shrink-0">
              <FileText className="h-4 w-4 text-primary" />
            </div>
            <div>
              <h3 className="font-sans font-medium text-title-md text-text-primary">
                Extracted webpage text — untrusted content.
              </h3>
              <p className="text-body-sm text-on-surface-variant">
                Plain text from the retrieved page only — separated from CyberShield&apos;s threat findings.
              </p>
            </div>
          </div>

          <Badge variant="outline" size="sm">
            UNTRUSTED STATIC SNAPSHOT
          </Badge>
        </div>

        {metadata?.metaDescription && (
          <div className="space-y-1">
            <span className="text-mono-sm uppercase font-mono text-on-surface-variant tracking-[0.12em] block">
              Meta Description
            </span>
            <p className="p-3 rounded-none bg-surface-container-low border border-outline-variant text-body-sm text-on-surface leading-relaxed break-words">
              {metadata.metaDescription}
            </p>
          </div>
        )}

        {/* Headings */}
        {content?.headings && content.headings.length > 0 && (
          <div className="space-y-2">
            <span className="text-mono-sm uppercase font-mono text-on-surface-variant tracking-[0.12em] block">
              Extracted Headings ({content.headings.length})
            </span>
            <ul className="space-y-1.5 bg-surface-container-low border border-outline-variant rounded-none p-3">
              {content.headings.slice(0, 12).map((heading, idx) => (
                <li key={`${heading}-${idx}`} className="text-body-sm text-on-surface font-medium break-words">
                  • {heading}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Main Visible Text with Scrollable Container & Expand/Collapse */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-mono-sm uppercase font-mono text-on-surface-variant tracking-[0.12em]">
              Extracted webpage text ({visibleText.length.toLocaleString()} chars)
            </span>
            {content?.truncated && (
              <span className="text-mono-sm font-mono text-on-surface-variant">Truncated to safety cap</span>
            )}
          </div>

          {hasVisibleText ? (
            <div
              data-testid="extracted-visible-text"
              className="max-h-72 overflow-y-auto p-3.5 rounded-none bg-surface-container-low border border-outline-variant font-mono text-xs text-on-surface leading-relaxed whitespace-pre-wrap break-words"
            >
              {displayedVisibleText}
            </div>
          ) : (
            <Alert variant="info" title="Text preview unavailable">
              No readable text was returned in the retrieved HTML snapshot, so the text preview is unavailable.
            </Alert>
          )}

          {hasVisibleText && shouldTruncateVisibleText && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsVisibleTextExpanded((prev) => !prev)}
              className="text-xs text-primary min-h-[36px]"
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
            <span className="text-mono-sm uppercase font-mono text-on-surface-variant tracking-[0.12em] block">
              Extracted Paragraphs ({paragraphs.length})
            </span>
            <div className="space-y-2">
              {displayedParagraphs.map((para, idx) => (
                <p
                  key={`para-${idx}`}
                  className="p-2.5 rounded-none border border-outline-variant bg-surface-container-low text-body-sm text-on-surface-variant leading-relaxed break-words"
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
                className="text-xs text-primary"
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
            <span className="text-mono-sm uppercase font-mono text-on-surface-variant tracking-[0.12em] block">
              Extracted Button Labels (Read-Only)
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

        <div className="flex items-center gap-2 text-body-sm text-on-surface-variant pt-2 border-t border-outline-variant">
          <Lock className="h-3.5 w-3.5 text-emerald-tessel shrink-0" />
          <span>{content?.extractionNotice || 'Rendered as inert plain text; scripts, forms, and external resources were not executed.'}</span>
        </div>
      </div>

      {/* Section 3 — Forms & Links Safe Summary */}
      <div className="border border-outline-variant rounded-none bg-surface-container p-5 sm:p-6 space-y-5">
        <div className="flex items-center gap-2.5 pb-3 border-b border-outline-variant">
          <div className="h-8 w-8 rounded bg-surface-container-low border border-outline-variant flex items-center justify-center shrink-0">
            <FormInput className="h-4 w-4 text-primary" />
          </div>
          <div>
            <h3 className="font-sans font-medium text-title-md text-text-primary">
              Detected Forms &amp; Link Counts (Read-Only)
            </h3>
            <p className="text-body-sm text-on-surface-variant">
              Read-only summary — no active forms or clickable links are rendered
            </p>
          </div>
        </div>

        {/* Summary Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div className="p-3 rounded-none bg-surface-container-low border border-outline-variant">
            <span className="block text-mono-sm uppercase text-on-surface-variant font-mono">Forms</span>
            <span className="text-xl font-mono font-bold text-text-primary tabular-nums">
              {forms.length}
            </span>
          </div>
          <div className="p-3 rounded-none bg-surface-container-low border border-outline-variant">
            <span className="block text-mono-sm uppercase text-on-surface-variant font-mono">
              Password Fields
            </span>
            <span className="text-xl font-mono font-bold text-text-primary tabular-nums">
              {extraction?.passwordFieldCount ?? 0}
            </span>
          </div>
          <div className="p-3 rounded-none bg-surface-container-low border border-outline-variant">
            <span className="block text-mono-sm uppercase text-on-surface-variant font-mono">
              Total Links
            </span>
            <span className="text-xl font-mono font-bold text-text-primary tabular-nums">
              {links.length}
            </span>
          </div>
          <div className="p-3 rounded-none bg-surface-container-low border border-outline-variant">
            <span className="block text-mono-sm uppercase text-on-surface-variant font-mono">
              External Links
            </span>
            <span className="text-xl font-mono font-bold text-text-primary tabular-nums">
              {extraction?.externalLinkCount ?? externalLinks.length}
            </span>
          </div>
        </div>

        {/* Forms Summary Table */}
        {forms.length > 0 && (
          <div className="space-y-2.5">
            <span className="text-mono-sm uppercase font-mono text-on-surface-variant tracking-[0.12em] block">
              Form Control Inventory
            </span>
            <div className="space-y-2.5">
              {forms.map((form, idx) => (
                <div
                  key={`form-sum-${idx}`}
                  className="p-3.5 rounded-none bg-surface-container-low border border-outline-variant space-y-2 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono font-bold text-on-surface">
                      Form #{idx + 1} · Method: {form.method}
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {form.hasPasswordField && <Badge variant="moderate" size="sm">Password Field</Badge>}
                      {form.isCrossOriginAction && (
                        <Badge variant="critical" size="sm">Cross-Origin Target</Badge>
                      )}
                    </div>
                  </div>
                  <div className="font-mono text-2xs text-on-surface-variant break-all">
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
          <div className="p-3.5 rounded-none bg-peach/45 dark:bg-surface-container-high border border-outline-variant space-y-2">
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-primary">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>Flagged Link Destinations ({suspiciousLinks.length})</span>
            </div>
            <ul className="space-y-1.5 text-xs">
              {suspiciousLinks.slice(0, 8).map((sl, idx) => (
                <li key={`susp-link-${idx}`} className="font-mono text-2xs break-all text-on-surface">
                  • [{sl.suspiciousFlags.join(', ')}] {sl.resolvedUrl || sl.href}
                </li>
              ))}
            </ul>
          </div>
        )}

        {links.length > 0 && (
          <div className="space-y-2">
            <span className="text-mono-sm uppercase font-mono text-on-surface-variant tracking-[0.12em] block">
              Extracted Links Sample ({links.length} total, Read-Only)
            </span>
            <div className="border border-outline-variant rounded-none overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-surface-container-low border-b border-outline-variant text-on-surface-variant">
                  <tr>
                    <th className="p-2.5">Anchor Text</th>
                    <th className="p-2.5">Scope</th>
                    <th className="p-2.5">Destination (Inert)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {displayedLinks.map((lnk, idx) => (
                    <tr key={`lnk-${idx}`} className="hover:bg-surface-container-low">
                      <td className="p-2.5 text-on-surface max-w-[180px] truncate">{lnk.text}</td>
                      <td className="p-2.5 whitespace-nowrap">
                        <Badge variant={lnk.isExternal ? 'cobalt' : 'outline'} size="sm">
                          {lnk.isExternal ? 'External' : lnk.isRelative ? 'Relative' : 'Internal'}
                        </Badge>
                      </td>
                      <td className="p-2.5 font-mono text-2xs text-on-surface-variant break-all">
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
                className="text-xs text-primary"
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
