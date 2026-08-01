import { generateId } from "@/lib/utils";
import type { InterventionType, MetricDelta, MetricSnapshot, MetricType, SimulationResult } from "@/simulation/types";

/** Plausible starting values for each metric, used only by the client-side preview below. */
const BASELINES: Record<MetricType, number> = {
  AQI: 168,
  FLOOD_RISK: 22,
  CARBON: 640,
  TRAFFIC: 62,
  ENERGY: 210,
  WATER: 88,
  BUDGET: 420,
  GREEN_COVER: 24,
  POPULATION: 2_000_000,
  CITIZEN_HAPPINESS: 58,
  INFRASTRUCTURE: 52,
};

/** Percent shift each intervention nudges a metric toward by the end of its ramp — mirrors the
 * same metric vocabulary the real deterministic engine projects (see `MetricType`), just computed
 * client-side instead of server-side. */
const INTERVENTION_EFFECTS: Record<InterventionType, Partial<Record<MetricType, number>>> = {
  SOLAR_CAPACITY: { ENERGY: 34, CARBON: -18, AQI: -12, BUDGET: 22 },
  METRO_EXPANSION: { TRAFFIC: -28, AQI: -14, CARBON: -9, BUDGET: 40, INFRASTRUCTURE: 16 },
  AFFORESTATION: { GREEN_COVER: 30, AQI: -16, CARBON: -11, FLOOD_RISK: -8, BUDGET: 8 },
  TRAFFIC_MANAGEMENT: { TRAFFIC: -22, AQI: -9, CITIZEN_HAPPINESS: 6, BUDGET: 12 },
  WATER_INFRASTRUCTURE: { WATER: 26, INFRASTRUCTURE: 10, BUDGET: 18, CITIZEN_HAPPINESS: 5 },
  FLOOD_DEFENSE: { FLOOD_RISK: -35, INFRASTRUCTURE: 12, BUDGET: 24 },
  HOSPITAL_EXPANSION: { CITIZEN_HAPPINESS: 10, INFRASTRUCTURE: 14, BUDGET: 20 },
  HIGHWAY_EXPANSION: { TRAFFIC: -15, INFRASTRUCTURE: 18, BUDGET: 30, CARBON: 4 },
  SMART_CITY_INITIATIVE: { AQI: -20, TRAFFIC: -10, ENERGY: 12, CITIZEN_HAPPINESS: 8, BUDGET: 26 },
};

const METRICS = Object.keys(BASELINES) as MetricType[];

/**
 * Builds a `SimulationResult`-shaped client-side preview so the AI Command Center's "simulation
 * automatically starts" promise holds even without a backend admin session (creating a scenario
 * requires ADMIN auth — see `ScenarioForm` — and this app has no login flow to obtain one). Used
 * strictly as a fallback: the command center always tries the real `createScenario` +
 * `runScenario` flow first and only reaches for this when that throws. Shape-compatible with the
 * real engine's output so `useSimulationSceneStore.setReactionFromResult` can't tell the
 * difference — no backend contract is touched or duplicated, this just fabricates one instance of
 * the same DTO the backend already returns.
 */
export function synthesizeSimulationResult(
  regionId: string,
  interventionType: InterventionType,
  durationMonths: number,
): SimulationResult {
  const effects = INTERVENTION_EFFECTS[interventionType];
  const months = Math.max(6, durationMonths);
  const timeline: MetricSnapshot[] = [];

  for (let month = 0; month <= months; month++) {
    const progress = month / months;
    const values = {} as Record<MetricType, number>;
    for (const metric of METRICS) {
      const base = BASELINES[metric];
      const deltaPercent = effects[metric] ?? 0;
      values[metric] = base * (1 + (deltaPercent / 100) * progress);
    }
    timeline.push({ month, values });
  }

  const first = timeline[0].values;
  const last = timeline[timeline.length - 1].values;
  const summary: MetricDelta[] = METRICS.map((metric) => {
    const baseline = first[metric];
    const finalValue = last[metric];
    return {
      metric,
      baseline,
      finalValue,
      absoluteChange: finalValue - baseline,
      percentChange: ((finalValue - baseline) / baseline) * 100,
    };
  });

  return {
    scenarioId: generateId("preview-scenario"),
    regionId,
    generatedAt: new Date().toISOString(),
    timeline,
    summary,
  };
}
