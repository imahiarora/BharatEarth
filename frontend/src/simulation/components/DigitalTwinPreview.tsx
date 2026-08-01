import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { Radio } from "lucide-react";
import { useMediaQuery } from "@/hooks";
import { SimulationTwinScene } from "@/simulation/components/SimulationTwinScene";
import type { HoloMetrics } from "@/simulation/components/HoloMarkerPanel";
import type { DemoRunPhase } from "@/simulation/hooks/useDemoRun";

interface DigitalTwinPreviewProps {
  phase: DemoRunPhase;
  metrics: HoloMetrics | null;
}

const PHASE_LABEL: Record<DemoRunPhase, string> = {
  idle: "Digital Twin",
  running: "Twin Reacting",
  done: "Projection Complete",
};

/**
 * A small, self-contained 3D digital twin preview embedded in the Simulation page — its own
 * `<Canvas>`, entirely independent of the app's persistent full-screen twin behind everything
 * else, so it can react to this page's own run state without touching global twin/camera store.
 * Framed higher and tighter (lower FOV) than the main twin's default chase camera for a more
 * isometric, city-builder-style aerial read at this smaller size.
 */
export function DigitalTwinPreview({ phase, metrics }: DigitalTwinPreviewProps) {
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  return (
    <div className="surface-panel relative h-72 w-full overflow-hidden rounded-xl sm:h-80">
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{ position: [17, 19, 17], fov: 34 }}
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
      >
        <SimulationTwinScene phase={phase} metrics={metrics} reduceMotion={reduceMotion} />
      </Canvas>

      <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-1.5 rounded-full border border-white/10 bg-black/30 px-2.5 py-1 backdrop-blur-sm">
        <Radio
          className={`h-3 w-3 ${phase === "running" ? "text-signal-green" : phase === "done" ? "text-azure-300" : "text-ink-tertiary"}`}
          strokeWidth={1.75}
        />
        <span className="font-mono text-2xs uppercase tracking-widest2 text-ink-secondary">
          {PHASE_LABEL[phase]}
        </span>
      </div>
    </div>
  );
}
