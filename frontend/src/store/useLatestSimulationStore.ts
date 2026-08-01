import { create } from "zustand";
import { generateRecommendations } from "@/simulation/utils/recommendations";
import { computeSustainabilityScore } from "@/simulation/utils/sustainability";
import { generateAlerts } from "@/alerts/utils/generateAlerts";
import type { Alert } from "@/alerts/types";
import type { SimulationResult } from "@/simulation/types";

export interface LatestSimulationMeta {
  scenarioName: string;
  budgetCapInrCrore?: number | null;
}

interface LatestSimulationState {
  result: SimulationResult | null;
  scenarioName: string | null;
  ranAt: string | null;
  sustainability: number;
  recommendations: string[];
  alerts: Alert[];
  setLatestSimulation: (result: SimulationResult, meta: LatestSimulationMeta) => void;
  clear: () => void;
}

const BASELINE_SUSTAINABILITY = 50;

/**
 * The one shared "what did the last simulation run produce" state every module reads from —
 * Analytics, Alerts, the Command Center's KPI summary, and the AI recommendations panel all derive
 * their view from this single store instead of each re-deriving (or re-running) a simulation.
 * Every producer of a simulation result (`SimulationPage`, the AI Command Center) calls
 * `setLatestSimulation` once a run — real or mock-fallback — resolves; this store then computes
 * the shared derived views itself (sustainability score, recommendations, alerts) so every
 * consumer always sees numbers derived the exact same way, regardless of which module triggered
 * the run.
 */
export const useLatestSimulationStore = create<LatestSimulationState>()((set) => ({
  result: null,
  scenarioName: null,
  ranAt: null,
  sustainability: BASELINE_SUSTAINABILITY,
  recommendations: [],
  alerts: [],
  setLatestSimulation: (result, meta) => {
    const baseline = result.timeline[0]?.values;
    const final = result.timeline[result.timeline.length - 1]?.values ?? baseline;
    const sustainability =
      baseline && final ? computeSustainabilityScore(final, baseline) : BASELINE_SUSTAINABILITY;

    set({
      result,
      scenarioName: meta.scenarioName,
      ranAt: new Date().toISOString(),
      sustainability,
      recommendations: generateRecommendations(result),
      alerts: generateAlerts(result, meta.scenarioName, meta.budgetCapInrCrore ?? null),
    });
  },
  clear: () =>
    set({
      result: null,
      scenarioName: null,
      ranAt: null,
      sustainability: BASELINE_SUSTAINABILITY,
      recommendations: [],
      alerts: [],
    }),
}));
