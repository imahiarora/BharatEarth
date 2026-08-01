import { AnimatePresence, motion } from "framer-motion";
import { Car, CloudFog, CloudRain, Flame, Leaf, Zap, X } from "lucide-react";
import { useSimulationSceneStore } from "@/store";
import { EASE_OUT_EXPO } from "@/components/motion/variants";
import type { ReactionLevels } from "@/twin/utils/simulationReaction";

const CATEGORIES: {
  key: keyof ReactionLevels;
  label: string;
  icon: typeof Car;
  color: string;
}[] = [
  { key: "traffic", label: "Traffic", icon: Car, color: "#ff8c3b" },
  { key: "pollution", label: "Air Quality", icon: CloudFog, color: "#8a97a8" },
  { key: "flood", label: "Flood Risk", icon: CloudRain, color: "#3dd6f5" },
  { key: "heat", label: "Heat", icon: Flame, color: "#ff5c3d" },
  { key: "green", label: "Green Cover", icon: Leaf, color: "#34d399" },
  { key: "energy", label: "Energy", icon: Zap, color: "#ffc24b" },
];

/**
 * The 2D "cinematic narration" for a running simulation reaction — a floating glass panel that
 * appears once a scenario has been run and shows each category's live (throttled, ~10Hz) level as
 * an animated meter. This is the Framer-Motion half of the reaction pipeline; the 3D half
 * (`SceneReactionController`) animates the scene itself via `useFrame` damping, not this component.
 */
export function ScenarioReactionHUD() {
  const isReacting = useSimulationSceneStore((s) => s.isReacting);
  const current = useSimulationSceneStore((s) => s.current);
  const scenarioName = useSimulationSceneStore((s) => s.activeScenarioName);
  const clearReaction = useSimulationSceneStore((s) => s.clearReaction);

  return (
    <AnimatePresence>
      {isReacting && (
        <motion.div
          initial={{ opacity: 0, y: -12, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.98 }}
          transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
          className="glass-chip pointer-events-auto w-64 rounded-2xl p-3.5"
        >
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-readout text-azure-400/80">Live Reaction</p>
              <p className="mt-0.5 truncate font-display text-xs text-ink-primary" title={scenarioName ?? undefined}>
                {scenarioName ?? "Scenario"}
              </p>
            </div>
            <button
              type="button"
              aria-label="Clear reaction"
              onClick={clearReaction}
              className="shrink-0 rounded-full p-1 text-ink-tertiary transition-colors hover:text-ink-primary"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex flex-col gap-2">
            {CATEGORIES.map(({ key, label, icon: Icon, color }) => {
              const value = current[key];
              return (
                <div key={key} className="flex items-center gap-2">
                  <Icon className="h-3 w-3 shrink-0 text-ink-tertiary" strokeWidth={1.75} />
                  <span className="w-16 shrink-0 text-2xs text-ink-secondary">{label}</span>
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/5">
                    <motion.div
                      className="h-full rounded-full"
                      style={{ backgroundColor: color }}
                      animate={{ width: `${Math.round(value * 100)}%` }}
                      transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
