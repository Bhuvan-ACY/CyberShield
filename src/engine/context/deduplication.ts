import { ThreatIndicator } from '../types';

export interface DeduplicationResult {
  deduplicated: ThreatIndicator[];
  savings: number;
}

/**
 * Deduplicates triggered threat indicators:
 * 1. Collapses duplicate rule IDs so repeating keywords only increment internal match counts.
 * 2. Filters overlapping text spans, keeping the higher-weight rule.
 * 3. Calculates point savings from deduplication.
 */
export function deduplicateIndicatorsWithSavings(indicators: ThreatIndicator[]): DeduplicationResult {
  if (indicators.length <= 1) {
    return { deduplicated: [...indicators], savings: 0 };
  }

  const rawSum = indicators.reduce((acc, ind) => acc + ind.weight, 0);

  // Map to hold unique rules by ruleId, taking highest weight/specificity if duplicate occurs
  const ruleMap = new Map<string, ThreatIndicator>();

  for (const item of indicators) {
    const existing = ruleMap.get(item.ruleId);
    if (!existing) {
      ruleMap.set(item.ruleId, item);
    } else {
      // If same rule triggered again, keep the one with higher weight or longer/more specific evidence
      if (
        item.weight > existing.weight ||
        (item.weight === existing.weight && item.matchedEvidence.length > existing.matchedEvidence.length)
      ) {
        ruleMap.set(item.ruleId, item);
      }
    }
  }

  // Collapse indicators sharing an explicit semantic dedupeGroup (cross-module deduplication)
  const dedupeGroupMap = new Map<string, ThreatIndicator>();
  const ungroupedOrWinning: ThreatIndicator[] = [];

  for (const item of ruleMap.values()) {
    if (!item.dedupeGroup) {
      ungroupedOrWinning.push(item);
      continue;
    }

    const existingGroupWinner = dedupeGroupMap.get(item.dedupeGroup);
    if (!existingGroupWinner) {
      dedupeGroupMap.set(item.dedupeGroup, item);
    } else if (
      item.weight > existingGroupWinner.weight ||
      (item.weight === existingGroupWinner.weight &&
        item.matchedEvidence.length > existingGroupWinner.matchedEvidence.length)
    ) {
      dedupeGroupMap.set(item.dedupeGroup, item);
    }
  }

  const uniqueList = [...ungroupedOrWinning, ...Array.from(dedupeGroupMap.values())];

  // Filter overlapping spans: if rule A and rule B span the exact same region, keep higher weight
  const filtered: ThreatIndicator[] = [];

  for (let i = 0; i < uniqueList.length; i++) {
    const current = uniqueList[i];
    let isSuppressed = false;

    if (current.startSpan !== undefined && current.endSpan !== undefined) {
      for (let j = 0; j < uniqueList.length; j++) {
        if (i === j) continue;
        const other = uniqueList[j];
        if (other.startSpan !== undefined && other.endSpan !== undefined) {
          // Check for exact or near-identical span
          const isExactSpan =
            current.startSpan === other.startSpan && current.endSpan === other.endSpan;
          if (isExactSpan && other.weight > current.weight) {
            isSuppressed = true;
            break;
          }
        }
      }
    }

    if (!isSuppressed) {
      filtered.push(current);
    }
  }

  const finalSum = filtered.reduce((acc, ind) => acc + ind.weight, 0);
  const savings = Math.max(0, rawSum - finalSum);

  return {
    deduplicated: filtered,
    savings,
  };
}

/**
 * Legacy wrapper for deduplication
 */
export function deduplicateIndicators(indicators: ThreatIndicator[]): ThreatIndicator[] {
  return deduplicateIndicatorsWithSavings(indicators).deduplicated;
}
