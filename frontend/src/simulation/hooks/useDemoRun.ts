import { useCallback, useEffect, useRef, useState } from "react";
import { buildSimulatedResult } from "@/simulation/mockData";
import { generateRecommendations } from "@/simulation/utils/recommendations";
import { computeSustainabilityScore } from "@/simulation/utils/sustainability";
import type { MetricType, Scenario, SimulationResult } from "@/simulation/types";

export type DemoRunPhase = "idle" | "running" | "done";

interface DemoRunState {
  phase: DemoRunPhase;
  /** 0–1 */
  progress: number;
  scenario: Scenario | null;
  values: Partial<Record<MetricType, number>>;
  /** Month-0 snapshot for whichever scenario is running — exposed so KPI cards can compute a
   * live percent-change against baseline during `running`, not just once `done`. */
  baseline: Partial<Record<MetricType, number>> | null;
  /** Composite 0-100 "Sustainability Score" — not a real `MetricType`, see `utils/sustainability`. */
  sustainability: number;
  result: SimulationResult | null;
  recommendations: string[];
}

const BASELINE_SUSTAINABILITY = 50;

const INITIAL_STATE: DemoRunState = {
  phase: "idle",
  progress: 0,
  scenario: null,
  values: {},
  baseline: null,
  sustainability: BASELINE_SUSTAINABILITY,
  result: null,
  recommendations: [],
};

/** Reveal window for a Demo Mode run — long enough to read as "computing", short enough not to drag. */
const DURATION_MS = 9000;

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Drives "Demo Mode": fetches the simulation result up front (never throws — see
 * `scenarioMutations.runScenario`'s own fallback, plus a defensive fallback here), then instead of
 * snapping straight to the final numbers, reveals it over ~9 seconds as a progress bar and
 * live-ticking metric tiles for the six headline metrics, ending with AI recommendations.
 */
export function useDemoRun() {
  const [state, setState] = useState<DemoRunState>(INITIAL_STATE);
  const frameRef = useRef<number>();

  const run = useCallback(
    async (scenario: Scenario, execute: () => Promise<SimulationResult>): Promise<SimulationResult> => {
      if (frameRef.current !== undefined) cancelAnimationFrame(frameRef.current);

      let result: SimulationResult;
      try {
        result = await execute();
      } catch {
        result = buildSimulatedResult(scenario);
      }

      const baseline = result.timeline[0]?.values;
      const final = result.timeline[result.timeline.length - 1]?.values ?? baseline;
      // All 11 metric keys the snapshot actually has — not just the 6 headline `DEMO_METRICS` —
      // so any consumer (KPI cards, the 3D twin's holographic markers) can read a live-ticking
      // value for any metric, not only the ones the KPI dashboard happens to headline.
      const metricKeys = Object.keys(baseline ?? final ?? {}) as MetricType[];

      const valuesAt = (eased: number) =>
        Object.fromEntries(
          metricKeys.map((metric) => {
            const from = baseline?.[metric] ?? final?.[metric] ?? 0;
            const to = final?.[metric] ?? from;
            return [metric, from + (to - from) * eased];
          })
        ) as Partial<Record<MetricType, number>>;

      // Sustainability is linear in each input metric's percent-change from baseline (see
      // `computeSustainabilityScore`), and each input metric is itself being lerped linearly here —
      // so the composite score can be lerped directly from its baseline (always 50) to its final
      // value with the same `eased` factor, without recomputing it from interpolated raw metrics.
      const finalSustainability =
        baseline && final ? computeSustainabilityScore(final, baseline) : BASELINE_SUSTAINABILITY;
      const sustainabilityAt = (eased: number) =>
        BASELINE_SUSTAINABILITY + (finalSustainability - BASELINE_SUSTAINABILITY) * eased;

      setState({
        phase: "running",
        progress: 0,
        scenario,
        values: valuesAt(0),
        baseline: baseline ?? null,
        sustainability: sustainabilityAt(0),
        result: null,
        recommendations: [],
      });

      return new Promise<SimulationResult>((resolve) => {
        const start = performance.now();
        const step = (now: number) => {
          const elapsed = now - start;
          const t = Math.min(1, elapsed / DURATION_MS);
          const eased = easeInOutCubic(t);
          const values = valuesAt(eased);
          const sustainability = sustainabilityAt(eased);

          if (t < 1) {
            setState((prev) => ({ ...prev, progress: t, values, sustainability }));
            frameRef.current = requestAnimationFrame(step);
          } else {
            setState({
              phase: "done",
              progress: 1,
              scenario,
              values,
              baseline: baseline ?? null,
              sustainability,
              result,
              recommendations: generateRecommendations(result),
            });
            resolve(result);
          }
        };
        frameRef.current = requestAnimationFrame(step);
      });
    },
    []
  );

  const reset = useCallback(() => {
    if (frameRef.current !== undefined) cancelAnimationFrame(frameRef.current);
    setState(INITIAL_STATE);
  }, []);

  useEffect(
    () => () => {
      if (frameRef.current !== undefined) cancelAnimationFrame(frameRef.current);
    },
    []
  );

  return { ...state, run, reset };
}
