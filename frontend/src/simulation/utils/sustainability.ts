import type { MetricType } from "@/simulation/types";

/**
 * A composite "Sustainability Score" isn't one of the backend's real `MetricType`s — it's derived
 * client-side from four of the metrics the deterministic engine already returns, the same spirit
 * as `deriveReactionLevels`' proxy metrics. Deliberately linear in each metric's percent change
 * from baseline, so a 50 baseline + weighted percent-change is meaningful and never needs
 * per-metric domain knowledge (AQI, GREEN_COVER, CARBON and CITIZEN_HAPPINESS all live on very
 * different absolute scales — percent change from baseline is what makes them comparable at all).
 */
const BASELINE_SCORE = 50;

const WEIGHTS: Partial<Record<MetricType, number>> = {
  GREEN_COVER: 60, // higher is better
  AQI: -45, // lower is better
  CARBON: -40, // lower is better
  CITIZEN_HAPPINESS: 35, // higher is better
};

function percentChange(current: number, baseline: number): number {
  if (!baseline) return 0;
  return (current - baseline) / baseline;
}

/** Computes the 0-100 sustainability score for one snapshot of metric values, relative to the
 * scenario's baseline (month 0) snapshot. */
export function computeSustainabilityScore(
  current: Record<MetricType, number>,
  baseline: Record<MetricType, number>
): number {
  let score = BASELINE_SCORE;
  for (const metric of Object.keys(WEIGHTS) as MetricType[]) {
    const weight = WEIGHTS[metric] ?? 0;
    score += percentChange(current[metric], baseline[metric]) * weight;
  }
  return Math.min(100, Math.max(0, score));
}
