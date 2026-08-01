import { create } from "zustand";
import { deriveReactionLevels, BASELINE_REACTION, type ReactionLevels } from "@/twin/utils/simulationReaction";
import type { SimulationResult } from "@/simulation/types";

interface SimulationSceneState {
  /** What the 3D scene is smoothly animating *toward* — set once, immediately, when a run completes. */
  target: ReactionLevels;
  /** A throttled (~10Hz) mirror of the 3D scene's actual smoothed values, for 2D UI — updated by
   * `SceneReactionController`, not written to directly by anything else. */
  current: ReactionLevels;
  activeScenarioName: string | null;
  isReacting: boolean;
  setReactionFromResult: (result: SimulationResult, scenarioName: string) => void;
  clearReaction: () => void;
  /** Internal: called every ~100ms by `SceneReactionController` to mirror its smoothed state. */
  reportCurrent: (current: ReactionLevels) => void;
}

/**
 * Bridges a completed simulation run to the persistent 3D twin. Deliberately holds only *target*
 * and a throttled *current* snapshot — the actual per-frame smoothing lives in
 * `SceneReactionController` (a `useFrame` loop, not React state), since animating three.js object
 * properties through 60fps store updates/re-renders would be far more expensive than mutating
 * refs directly.
 */
export const useSimulationSceneStore = create<SimulationSceneState>()((set) => ({
  target: BASELINE_REACTION,
  current: BASELINE_REACTION,
  activeScenarioName: null,
  isReacting: false,
  setReactionFromResult: (result, scenarioName) =>
    set({
      target: deriveReactionLevels(result.summary),
      activeScenarioName: scenarioName,
      isReacting: true,
    }),
  clearReaction: () =>
    set({ target: BASELINE_REACTION, activeScenarioName: null, isReacting: false }),
  reportCurrent: (current) => set({ current }),
}));
