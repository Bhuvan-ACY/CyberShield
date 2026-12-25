import React, { createContext, useContext, useState, useCallback, useRef, ReactNode } from 'react';
import {
  CombinedUrlAssessmentResult,
  ThreatAnalysisRequest,
  ThreatAssessmentResult,
} from '@/engine/types';
import {
  analyzeWebsiteContent,
  combineUrlAndWebsiteAssessments,
  createEmptyWebsiteContentResult,
  runThreatAnalysis,
} from '@/engine';
import {
  inspectWebsiteViaEdge,
  persistUrlInspectionSummary,
} from '../services/websiteInspectionService';

export interface AnalysisContextType {
  currentResult: ThreatAssessmentResult | null;
  lastRequest: ThreatAnalysisRequest | null;
  isAnalyzing: boolean;
  isInspectingWebsite: boolean;
  urlAssessmentBundle: CombinedUrlAssessmentResult | null;
  analyze: (request: ThreatAnalysisRequest) => ThreatAssessmentResult;
  inspectWebsiteForUrl: (targetUrl?: string) => Promise<CombinedUrlAssessmentResult | null>;
  clearWebsitePreview: () => void;
  clearAnalysis: () => void;
}

const AnalysisContext = createContext<AnalysisContextType | undefined>(undefined);

export const AnalysisProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentResult, setCurrentResult] = useState<ThreatAssessmentResult | null>(null);
  const [lastRequest, setLastRequest] = useState<ThreatAnalysisRequest | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [isInspectingWebsite, setIsInspectingWebsite] = useState<boolean>(false);
  const [urlAssessmentBundle, setUrlAssessmentBundle] =
    useState<CombinedUrlAssessmentResult | null>(null);

  // Sequence counter to ignore late website-inspection responses from earlier URL submissions
  const inspectionSeqRef = useRef(0);

  const analyze = useCallback((request: ThreatAnalysisRequest): ThreatAssessmentResult => {
    inspectionSeqRef.current += 1;
    setIsAnalyzing(true);
    setLastRequest(request);
    setIsInspectingWebsite(false);

    // Run deterministic heuristic engine synchronously in memory (never contacts target sites)
    const result = runThreatAnalysis(request);

    if (request.type === 'url') {
      const notRequestedContent = createEmptyWebsiteContentResult('not_requested');
      const bundle = combineUrlAndWebsiteAssessments(result, notRequestedContent);
      setUrlAssessmentBundle(bundle);
      setCurrentResult(bundle.combinedResult);
      setIsAnalyzing(false);
      return bundle.combinedResult;
    }

    setUrlAssessmentBundle(null);
    setCurrentResult(result);
    setIsAnalyzing(false);
    return result;
  }, []);

  const inspectWebsiteForUrl = useCallback(
    async (explicitUrl?: string): Promise<CombinedUrlAssessmentResult | null> => {
      const targetUrl = (explicitUrl || lastRequest?.url || currentResult?.extractedUrls[0] || '').trim();
      if (!targetUrl) {
        return null;
      }

      const requestSeq = ++inspectionSeqRef.current;

      // Ensure passive URL analysis always completes immediately first (resilient even if fetch fails)
      const passiveResult =
        urlAssessmentBundle?.urlAnalysisResult &&
        urlAssessmentBundle.urlAnalysisResult.submittedText?.trim() === targetUrl
          ? urlAssessmentBundle.urlAnalysisResult
          : runThreatAnalysis({ type: 'url', url: targetUrl });

      setLastRequest({ type: 'url', url: targetUrl });
      const pendingBundle = combineUrlAndWebsiteAssessments(
        passiveResult,
        createEmptyWebsiteContentResult('pending')
      );
      setUrlAssessmentBundle(pendingBundle);
      setCurrentResult(pendingBundle.combinedResult);
      setIsInspectingWebsite(true);

      try {
        const extraction = await inspectWebsiteViaEdge(targetUrl);

        // Ignore late response if URL changed or another request superseded this one
        if (requestSeq !== inspectionSeqRef.current) {
          return null;
        }

        const contentAnalysis = analyzeWebsiteContent(
          extraction,
          passiveResult.urlAnalyses[0]
        );
        const finalBundle = combineUrlAndWebsiteAssessments(passiveResult, contentAnalysis);

        setUrlAssessmentBundle(finalBundle);
        setCurrentResult(finalBundle.combinedResult);

        // Optional non-blocking summary log persistence for authenticated sessions
        if (
          contentAnalysis.status === 'completed' ||
          contentAnalysis.status === 'partially_completed' ||
          contentAnalysis.status === 'blocked_by_policy'
        ) {
          void persistUrlInspectionSummary(finalBundle);
        }

        return finalBundle;
      } finally {
        if (requestSeq === inspectionSeqRef.current) {
          setIsInspectingWebsite(false);
        }
      }
    },
    [currentResult, lastRequest, urlAssessmentBundle]
  );

  const clearWebsitePreview = useCallback(() => {
    inspectionSeqRef.current += 1;
    setIsInspectingWebsite(false);

    if (urlAssessmentBundle) {
      const resetBundle = combineUrlAndWebsiteAssessments(
        urlAssessmentBundle.urlAnalysisResult,
        createEmptyWebsiteContentResult('not_requested')
      );
      setUrlAssessmentBundle(resetBundle);
      setCurrentResult(resetBundle.combinedResult);
    }
  }, [urlAssessmentBundle]);

  const clearAnalysis = useCallback(() => {
    inspectionSeqRef.current += 1;
    setCurrentResult(null);
    setLastRequest(null);
    setUrlAssessmentBundle(null);
    setIsAnalyzing(false);
    setIsInspectingWebsite(false);
  }, []);

  return (
    <AnalysisContext.Provider
      value={{
        currentResult,
        lastRequest,
        isAnalyzing,
        isInspectingWebsite,
        urlAssessmentBundle,
        analyze,
        inspectWebsiteForUrl,
        clearWebsitePreview,
        clearAnalysis,
      }}
    >
      {children}
    </AnalysisContext.Provider>
  );
};

export function useAnalysis(): AnalysisContextType {
  const context = useContext(AnalysisContext);
  if (!context) {
    throw new Error('useAnalysis must be used within an AnalysisProvider');
  }
  return context;
}
