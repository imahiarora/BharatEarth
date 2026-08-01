import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useSimulationSceneStore } from "@/store";
import type { ReactionLevels } from "@/twin/utils/simulationReaction";

const DAMPING_RATE = 0.6; // ~5s to settle (3 time-constants at 1/0.6s each)
const REPORT_INTERVAL = 0.1; // ~10Hz mirror into the store, for 2D UI

interface SceneReactionControllerProps {
  reactionRef: React.MutableRefObject<ReactionLevels>;
}

/**
 * The one place per-frame smoothing happens for simulation reactions. Every other reactive
 * subsystem just reads `reactionRef.current.*` in its own `useFrame` — this component is what
 * makes those values glide toward the store's `target` instead of snapping, which is the whole
 * point ("avoid instant state changes"). Runs unconditionally (cheap: six scalar lerps a frame)
 * and mirrors its state into the store at a throttled rate so 2D UI can react without subscribing
 * at 60fps.
 */
export function SceneReactionController({ reactionRef }: SceneReactionControllerProps) {
  const target = useSimulationSceneStore((s) => s.target);
  const reportCurrent = useSimulationSceneStore((s) => s.reportCurrent);
  const sinceLastReport = useRef(0);

  useFrame((_, delta) => {
    const current = reactionRef.current;
    const smoothing = 1 - Math.exp(-delta * DAMPING_RATE);

    current.traffic += (target.traffic - current.traffic) * smoothing;
    current.pollution += (target.pollution - current.pollution) * smoothing;
    current.flood += (target.flood - current.flood) * smoothing;
    current.heat += (target.heat - current.heat) * smoothing;
    current.green += (target.green - current.green) * smoothing;
    current.energy += (target.energy - current.energy) * smoothing;

    sinceLastReport.current += delta;
    if (sinceLastReport.current >= REPORT_INTERVAL) {
      sinceLastReport.current = 0;
      reportCurrent({ ...current });
    }
  });

  return null;
}
