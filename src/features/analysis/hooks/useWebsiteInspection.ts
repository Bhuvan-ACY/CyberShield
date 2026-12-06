import { useMutation } from '@tanstack/react-query';
import { WebsiteInspectionExtraction } from '@/engine/types';
import { inspectWebsiteViaEdge } from '../services/websiteInspectionService';

/**
 * TanStack Query mutation for explicit, user-triggered safe website content inspection.
 * Never triggers automatically on input change or passive URL analysis.
 */
export function useWebsiteInspection() {
  return useMutation<WebsiteInspectionExtraction, Error, string>({
    mutationKey: ['analysis', 'website-inspection'],
    mutationFn: async (url: string) => inspectWebsiteViaEdge(url),
    retry: 0,
  });
}
