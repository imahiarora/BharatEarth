import type { MetricDelta, MetricType, SimulationResult } from "@/simulation/types";

/** The six headline metrics Demo Mode animates and reports on, in display order. */
export const DEMO_METRICS: MetricType[] = ["AQI", "TRAFFIC", "FLOOD_RISK", "CARBON", "POPULATION", "BUDGET"];

function pct(delta: MetricDelta): string {
  return `${Math.abs(delta.percentChange).toFixed(1)}%`;
}

/** Below this, a change reads as noise rather than a real trend — match `MetricSummaryGrid`'s own threshold. */
function isFlat(delta: MetricDelta): boolean {
  return Math.abs(delta.percentChange) < 0.05;
}

const RULES: Record<MetricType, { test: (d: MetricDelta) => boolean; message: (d: MetricDelta) => string }[]> = {
  AQI: [
    { test: isFlat, message: () => `Air quality holds steady — no material shift from this intervention mix.` },
    {
      test: (d) => d.absoluteChange < 0,
      message: (d) => `Air quality improves by ${pct(d)} — sustain monitoring near industrial corridors to lock in the gain.`,
    },
    {
      test: (d) => d.absoluteChange >= 0,
      message: (d) => `AQI is projected to rise by ${pct(d)} — pair this plan with stricter emission controls to offset the increase.`,
    },
  ],
  TRAFFIC: [
    { test: isFlat, message: () => `Traffic congestion holds steady — no material shift from this intervention mix.` },
    {
      test: (d) => d.absoluteChange < 0,
      message: (d) => `Traffic congestion eases by ${pct(d)} — coordinated signal timing could compound the improvement.`,
    },
    {
      test: (d) => d.absoluteChange >= 0,
      message: (d) => `Congestion is projected to worsen by ${pct(d)} — consider phasing in demand-management measures alongside this rollout.`,
    },
  ],
  FLOOD_RISK: [
    { test: isFlat, message: () => `Flood risk holds steady — no material shift from this intervention mix.` },
    {
      test: (d) => d.absoluteChange < 0,
      message: (d) => `Flood risk drops by ${pct(d)} — prioritise drainage upgrades in the highest-exposure wards to extend this benefit.`,
    },
    {
      test: (d) => d.absoluteChange >= 0,
      message: (d) => `Flood risk trends up ${pct(d)} — a parallel flood-defense intervention would offset this exposure.`,
    },
  ],
  CARBON: [
    { test: isFlat, message: () => `Carbon emissions hold steady — no material shift from this intervention mix.` },
    {
      test: (d) => d.absoluteChange < 0,
      message: (d) => `Carbon emissions fall by ${pct(d)} — on pace to support state decarbonisation targets.`,
    },
    {
      test: (d) => d.absoluteChange >= 0,
      message: (d) => `Emissions are projected to climb ${pct(d)} — renewable-capacity additions would help flatten this curve.`,
    },
  ],
  POPULATION: [
    { test: isFlat, message: () => `Population served holds steady — no material shift from this intervention mix.` },
    {
      test: (d) => d.absoluteChange >= 0,
      message: (d) =>
        `${Math.round(Math.abs(d.absoluteChange)).toLocaleString("en-IN")} more residents gain infrastructure access — plan capacity buffers for continued growth.`,
    },
    {
      test: (d) => d.absoluteChange < 0,
      message: (d) => `Population served contracts by ${pct(d)} — verify this reflects intended service-area scope.`,
    },
  ],
  BUDGET: [
    { test: isFlat, message: () => `Budget utilisation holds steady — no material shift from this intervention mix.` },
    {
      test: (d) => d.absoluteChange >= 0,
      message: (d) =>
        `Budget utilisation reaches ₹${Math.round(d.finalValue).toLocaleString("en-IN")} crore — confirm this stays within the scenario's budget cap.`,
    },
    {
      test: (d) => d.absoluteChange < 0,
      message: (d) => `Budget utilisation improves efficiency by ${pct(d)} — the plan is projected to come in under initial allocation.`,
    },
  ],
  // Not surfaced by Demo Mode's headline tiles, but kept so this stays exhaustive over MetricType.
  ENERGY: [{ test: () => true, message: (d) => `Energy demand shifts by ${pct(d)}.` }],
  WATER: [{ test: () => true, message: (d) => `Water stress shifts by ${pct(d)}.` }],
  GREEN_COVER: [{ test: () => true, message: (d) => `Green cover shifts by ${pct(d)}.` }],
  CITIZEN_HAPPINESS: [{ test: () => true, message: (d) => `Citizen happiness shifts by ${pct(d)}.` }],
  INFRASTRUCTURE: [{ test: () => true, message: (d) => `Infrastructure score shifts by ${pct(d)}.` }],
};

/** Builds plain-language recommendations for the six headline metrics from a completed simulation run. */
export function generateRecommendations(result: SimulationResult): string[] {
  const byMetric = new Map(result.summary.map((d) => [d.metric, d]));
  const messages: string[] = [];

  for (const metric of DEMO_METRICS) {
    const delta = byMetric.get(metric);
    if (!delta) continue;
    const rule = RULES[metric].find((r) => r.test(delta));
    if (rule) messages.push(rule.message(delta));
  }

  return messages;
}
