// @vitest-environment happy-dom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AnalysisProvider } from '@/features/analysis/context/AnalysisContext';
import { AnalysisForm } from '@/features/analysis/components/AnalysisForm';
import { ResultsPage } from '@/features/analysis/pages/ResultsPage';
import * as inspectionService from '@/features/analysis/services/websiteInspectionService';
import { WebsiteInspectionExtraction } from '@/engine/types';

vi.mock('@/features/analysis/services/websiteInspectionService', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/features/analysis/services/websiteInspectionService')>();
  return {
    ...actual,
    inspectWebsiteViaEdge: vi.fn(),
    persistUrlInspectionSummary: vi.fn().mockResolvedValue(true),
  };
});

function renderAnalysisFlow(initialRoute = '/app/analyze') {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[initialRoute]}>
        <AnalysisProvider>
          <Routes>
            <Route path="/app/analyze" element={<AnalysisForm />} />
            <Route path="/app/analyze/results" element={<ResultsPage />} />
            <Route path="/app/analyze/checklist" element={<div>Checklist View</div>} />
          </Routes>
        </AnalysisProvider>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('Standalone URL Inspection & Website Content Preview UI', () => {
  const mockedInspect = vi.mocked(inspectionService.inspectWebsiteViaEdge);

  beforeEach(() => {
    mockedInspect.mockReset();
  });

  afterEach(() => {
    cleanup();
  });

  it('preserves existing threat tabs and keeps message analysis functional', () => {
    renderAnalysisFlow();

    expect(screen.getByRole('button', { name: /Message \/ SMS \/ Email/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Standalone URL Inspection/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /QR Code \(Quishing\)/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Mobile App Permissions/i })).toBeTruthy();

    const textarea = screen.getByLabelText(/Input validation/i);
    fireEvent.change(textarea, {
      target: { value: 'URGENT: Share your 6-digit OTP immediately to avoid SBI account suspension today.' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Analyze Threat Heuristics/i }));

    expect(screen.getByText(/Threat Assessment Result/i)).toBeTruthy();
    expect(mockedInspect).not.toHaveBeenCalled();
  });

  it('requires explicit user action for website inspection and allows passive-only ANALYZE URL', () => {
    renderAnalysisFlow();

    fireEvent.click(screen.getByRole('button', { name: /Standalone URL Inspection/i }));

    const urlInput = screen.getByPlaceholderText(/Paste the link/i);
    fireEvent.change(urlInput, { target: { value: 'https://sbi-verification.top/kyc' } });

    // Typing never triggers automatic retrieval
    expect(mockedInspect).not.toHaveBeenCalled();
    expect(screen.getByText(/Passive Analysis & Controlled Website Inspection Notice/i)).toBeTruthy();

    // Run passive-only ANALYZE URL
    fireEvent.click(screen.getByRole('button', { name: /^ANALYZE URL$/i }));

    expect(mockedInspect).not.toHaveBeenCalled();
    expect(screen.getByText(/Threat Assessment Result/i)).toBeTruthy();
    expect(screen.getByText('NOT REQUESTED')).toBeTruthy();
    expect(screen.getByText(/URL Parsing Score/i)).toBeTruthy();
  });

  it('enforces explicit consent checkbox on Run Complete URL Assessment', () => {
    renderAnalysisFlow();

    fireEvent.click(screen.getByRole('button', { name: /Standalone URL Inspection/i }));
    const urlInput = screen.getByPlaceholderText(/Paste the link/i);
    fireEvent.change(urlInput, { target: { value: 'https://example.org/' } });

    fireEvent.click(screen.getByRole('button', { name: /Run Complete URL Assessment/i }));
    expect(screen.getByText(/Please confirm explicit consent/i)).toBeTruthy();
    expect(mockedInspect).not.toHaveBeenCalled();
  });

  it('shows loading state while inspecting, then safely renders extracted content with expand/collapse and all 5 result tabs', async () => {
    const longBody = 'Safe public documentation paragraph. '.repeat(35);
    const untrustedSnippet = '<script>window.__xssExecuted = true;</script>';

    let resolveFetch: (val: WebsiteInspectionExtraction) => void = () => {};
    mockedInspect.mockImplementation(
      () =>
        new Promise<WebsiteInspectionExtraction>((resolve) => {
          resolveFetch = resolve;
        })
    );

    renderAnalysisFlow();
    fireEvent.click(screen.getByRole('button', { name: /Standalone URL Inspection/i }));

    const urlInput = screen.getByPlaceholderText(/Paste the link/i);
    fireEvent.change(urlInput, { target: { value: 'https://docs.example.org/help' } });

    fireEvent.click(screen.getByRole('button', { name: /^INSPECT WEBSITE$/i }));

    // Immediately transitions to ResultsPage showing live pending retrieval indicator
    expect(screen.getByText(/Threat Assessment Result/i)).toBeTruthy();
    expect(screen.getByText('PENDING')).toBeTruthy();

    // Resolve controlled inspection snapshot
    resolveFetch({
      submittedUrl: 'https://docs.example.org/help',
      normalizedUrl: 'https://docs.example.org/help',
      domain: 'docs.example.org',
      status: 'completed',
      metadata: {
        title: 'Example Docs Portal',
        metaDescription: 'Developer guide overview.',
        httpStatus: 200,
        contentType: 'text/html',
        finalUrl: 'https://docs.example.org/help',
        redirectChain: ['https://docs.example.org/help'],
        retrievedAt: '2026-12-06T08:00:00.000Z',
        openGraph: {},
      },
      content: {
        mainVisibleText: `${longBody} Literal text check: ${untrustedSnippet}`,
        headings: ['API Reference'],
        paragraphs: ['Paragraph 1', 'Paragraph 2', 'Paragraph 3', 'Paragraph 4'],
        labels: [],
        buttonTexts: ['Read More'],
        truncated: false,
        originalByteLength: 2048,
        extractionNotice: 'Static HTML snapshot only.',
      },
      forms: [],
      passwordFieldCount: 0,
      sensitiveFieldCount: 0,
      links: [{ text: 'Home', href: '/', isRelative: true, isExternal: false, suspiciousFlags: [] }],
      externalLinkCount: 0,
      brandReferences: [],
    });

    await waitFor(() => {
      expect(screen.getByText('COMPLETED')).toBeTruthy();
    });

    // Switch through all 5 URL Result tabs
    fireEvent.click(screen.getByRole('button', { name: /URL Evidence/i }));
    expect(screen.getByText(/Static URL Structural & Domain Inspection/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /Website Content/i }));
    expect(screen.getByText('Example Docs Portal')).toBeTruthy();
    expect(screen.getByText('UNTRUSTED STATIC SNAPSHOT')).toBeTruthy();

    // Expand & Collapse long text and verify escaped text rendering
    const expandBtn = screen.getByRole('button', { name: /Expand Full Extracted Text/i });
    fireEvent.click(expandBtn);

    const visibleBox = screen.getByTestId('extracted-visible-text');
    expect(visibleBox.textContent).toContain(untrustedSnippet);
    expect(document.querySelectorAll('script').length).toBe(0);

    fireEvent.click(screen.getByRole('button', { name: /Collapse Extracted Text/i }));
    expect(screen.getByRole('button', { name: /Expand Full Extracted Text/i })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /Content Threat Evidence/i }));
    expect(screen.getByText(/Website Content Detection Evidence/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /Recommendations/i }));
    expect(screen.getByText(/Context-Aware Security Recommendations/i)).toBeTruthy();
  });

  it('preserves passive URL findings when website retrieval fails or is blocked by SSRF policy', async () => {
    mockedInspect.mockResolvedValue({
      submittedUrl: 'https://sbi-portal-login.top/auth',
      normalizedUrl: 'https://sbi-portal-login.top/auth',
      domain: 'sbi-portal-login.top',
      status: 'blocked_by_policy',
      forms: [],
      passwordFieldCount: 0,
      sensitiveFieldCount: 0,
      links: [],
      externalLinkCount: 0,
      brandReferences: [],
      errorCode: 'DNS_VALIDATION_FAILED',
      errorMessage: 'Target domain resolved to a restricted IP address.',
    });

    renderAnalysisFlow();
    fireEvent.click(screen.getByRole('button', { name: /Standalone URL Inspection/i }));
    fireEvent.change(screen.getByPlaceholderText(/Paste the link/i), {
      target: { value: 'https://sbi-portal-login.top/auth' },
    });

    const checkbox = screen.getByLabelText(/I consent to CyberShield performing passive URL/i);
    fireEvent.click(checkbox);
    fireEvent.click(screen.getByRole('button', { name: /Run Complete URL Assessment/i }));

    await waitFor(() => {
      expect(screen.getByText('BLOCKED BY POLICY')).toBeTruthy();
    });

    // Passive URL score & findings remain fully intact and visible!
    expect(screen.getByText(/URL Parsing Score/i)).toBeTruthy();
    expect(screen.getByRole('button', { name: /Edit URL/i })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Retry/i })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /URL Evidence/i }));
    expect(screen.getByText(/Brand Impersonation \/ Typosquatting/i)).toBeTruthy();
  });

  it('shows actionable message and Edit URL without retry when input is rejected (@ syntax)', async () => {
    mockedInspect.mockResolvedValue({
      submittedUrl: 'https://user:pass@sbi-login.top/',
      normalizedUrl: 'https://user:pass@sbi-login.top/',
      domain: '',
      status: 'blocked_by_policy',
      forms: [],
      passwordFieldCount: 0,
      sensitiveFieldCount: 0,
      links: [],
      externalLinkCount: 0,
      brandReferences: [],
      errorCode: 'INVALID_URL',
      errorMessage:
        'The inspection service rejected this URL. Check that it has a hostname and no embedded username or password.',
    });

    renderAnalysisFlow();
    fireEvent.click(screen.getByRole('button', { name: /Standalone URL Inspection/i }));
    expect(
      screen.getByText(/URL analysis runs offline\. Website inspection is optional and previews extracted text only\./i)
    ).toBeTruthy();

    fireEvent.change(screen.getByPlaceholderText(/Paste the link/i), {
      target: { value: 'https://user:pass@sbi-login.top/' },
    });
    fireEvent.click(screen.getByRole('button', { name: /^INSPECT WEBSITE$/i }));

    await waitFor(() => {
      expect(screen.getByText('BLOCKED BY POLICY')).toBeTruthy();
    });

    expect(
      screen.getByText(
        /The inspection service rejected this URL\. Check that it has a hostname and no embedded username or password\./i
      )
    ).toBeTruthy();
    expect(screen.getByRole('button', { name: /Edit URL/i })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Retry Inspect Website/i })).toBeNull();
    expect(screen.getByText(/URL Parsing Score/i)).toBeTruthy();
  });

  it('shows Content unavailable on timeout and preserves passive URL results', async () => {
    mockedInspect.mockResolvedValue({
      submittedUrl: 'https://slow-site.example.org/',
      normalizedUrl: 'https://slow-site.example.org/',
      domain: 'slow-site.example.org',
      status: 'failed',
      forms: [],
      passwordFieldCount: 0,
      sensitiveFieldCount: 0,
      links: [],
      externalLinkCount: 0,
      brandReferences: [],
      errorCode: 'CONNECTION_TIMEOUT',
      errorMessage: 'Target website timed out before responding.',
    });

    renderAnalysisFlow();
    fireEvent.click(screen.getByRole('button', { name: /Standalone URL Inspection/i }));
    fireEvent.change(screen.getByPlaceholderText(/Paste the link/i), {
      target: { value: 'https://slow-site.example.org/' },
    });
    fireEvent.click(screen.getByRole('button', { name: /^INSPECT WEBSITE$/i }));

    await waitFor(() => {
      expect(screen.getByText('FAILED')).toBeTruthy();
    });

    expect(screen.getByText(/Content unavailable/i)).toBeTruthy();
    expect(screen.getByRole('button', { name: /Retry Inspect Website/i })).toBeTruthy();
    expect(screen.getByText(/URL Parsing Score/i)).toBeTruthy();
  });

  it('explains when retrieved HTML returns empty readable text', async () => {
    mockedInspect.mockResolvedValue({
      submittedUrl: 'https://empty.example.org/',
      normalizedUrl: 'https://empty.example.org/',
      domain: 'empty.example.org',
      status: 'completed',
      metadata: {
        title: 'Blank Shell',
        metaDescription: '',
        httpStatus: 200,
        contentType: 'text/html',
        finalUrl: 'https://empty.example.org/',
        redirectChain: ['https://empty.example.org/'],
        retrievedAt: '2026-12-24T12:00:00.000Z',
        openGraph: {},
      },
      content: {
        mainVisibleText: '',
        headings: [],
        paragraphs: [],
        labels: [],
        buttonTexts: [],
        truncated: false,
        originalByteLength: 120,
        extractionNotice: 'Static HTML snapshot only.',
      },
      forms: [],
      passwordFieldCount: 0,
      sensitiveFieldCount: 0,
      links: [],
      externalLinkCount: 0,
      brandReferences: [],
    });

    renderAnalysisFlow();
    fireEvent.click(screen.getByRole('button', { name: /Standalone URL Inspection/i }));
    fireEvent.change(screen.getByPlaceholderText(/Paste the link/i), {
      target: { value: 'https://empty.example.org/' },
    });
    fireEvent.click(screen.getByRole('button', { name: /^INSPECT WEBSITE$/i }));

    await waitFor(() => {
      expect(screen.getByText('COMPLETED')).toBeTruthy();
    });

    expect(screen.getByText(/Extracted webpage text — untrusted content\./i)).toBeTruthy();
    expect(
      screen.getByText(/No readable text was returned in the retrieved HTML snapshot, so the text preview is unavailable\./i)
    ).toBeTruthy();
  });

  it('ignores delayed inspection responses after the URL input changes', async () => {
    let resolveDelayed: (val: WebsiteInspectionExtraction) => void = () => {};
    mockedInspect.mockImplementationOnce(
      () =>
        new Promise<WebsiteInspectionExtraction>((resolve) => {
          resolveDelayed = resolve;
        })
    );

    renderAnalysisFlow();
    fireEvent.click(screen.getByRole('button', { name: /Standalone URL Inspection/i }));

    const urlInput = screen.getByPlaceholderText(/Paste the link/i);
    fireEvent.change(urlInput, { target: { value: 'https://old.example.org/' } });
    fireEvent.click(screen.getByRole('button', { name: /^INSPECT WEBSITE$/i }));

    // Navigate back and change URL while first request is still pending
    fireEvent.click(screen.getByRole('button', { name: /New Triage/i }));
    fireEvent.click(screen.getByRole('button', { name: /Standalone URL Inspection/i }));
    const newInput = screen.getByPlaceholderText(/Paste the link/i);
    fireEvent.change(newInput, { target: { value: 'https://new-safe.example.org/' } });
    fireEvent.click(screen.getByRole('button', { name: /^ANALYZE URL$/i }));

    // Now resolve the delayed old request
    resolveDelayed({
      submittedUrl: 'https://old.example.org/',
      normalizedUrl: 'https://old.example.org/',
      domain: 'old.example.org',
      status: 'completed',
      metadata: {
        title: 'Stale Old Page',
        metaDescription: '',
        httpStatus: 200,
        contentType: 'text/html',
        finalUrl: 'https://old.example.org/',
        redirectChain: ['https://old.example.org/'],
        retrievedAt: '2026-12-24T12:00:00.000Z',
        openGraph: {},
      },
      content: {
        mainVisibleText: 'Stale old body content',
        headings: [],
        paragraphs: [],
        labels: [],
        buttonTexts: [],
        truncated: false,
        originalByteLength: 200,
        extractionNotice: 'Static HTML snapshot only.',
      },
      forms: [],
      passwordFieldCount: 0,
      sensitiveFieldCount: 0,
      links: [],
      externalLinkCount: 0,
      brandReferences: [],
    });

    await waitFor(() => {
      expect(screen.getByText('NOT REQUESTED')).toBeTruthy();
    });
    expect(screen.queryByText('Stale Old Page')).toBeNull();
  });
});
