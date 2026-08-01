import { motion } from "framer-motion";
import { CloudFog, Car, Zap, Droplets, Factory, type LucideIcon } from "lucide-react";
import { useAnimatedNumber } from "@/hooks";
import { EASE_OUT_EXPO } from "@/components/motion/variants";

export interface HoloMetrics {
  aqi: number;
  traffic: number;
  energy: number;
  water: number;
  emissions: number;
}

interface MarkerDef {
  key: keyof HoloMetrics;
  label: string;
  icon: LucideIcon;
  unit: string;
}

const MARKERS: MarkerDef[] = [
  { key: "aqi", label: "AQI", icon: CloudFog, unit: "" },
  { key: "traffic", label: "Traffic", icon: Car, unit: "/100" },
  { key: "energy", label: "Energy", icon: Zap, unit: "MW" },
  { key: "water", label: "Water", icon: Droplets, unit: "/100" },
  { key: "emissions", label: "Emissions", icon: Factory, unit: "kt" },
];

interface HoloMarkerPanelProps {
  metrics: HoloMetrics;
  live: boolean;
}

/**
 * Floating holographic HUD above the Simulation page's city preview — the same `.holo-panel`/
 * `.holo-tile` visual language as the main twin's per-city HUD (`HoloCityPanel`), scaled down to
 * the five metrics called out for this experience: AQI, traffic, energy, water and emissions.
 * Mounted via drei's `<Html>` inside the 3D scene, so this is regular DOM/CSS layered over the
 * canvas at the projected 3D point, not WebGL geometry.
 */
export function HoloMarkerPanel({ metrics, live }: HoloMarkerPanelProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.94, y: 6 }}
      transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
      className="holo-panel pointer-events-none w-[19rem] p-3.5"
    >
      <p className="mb-2.5 flex items-center gap-1.5 text-readout text-azure-300/90">
        <span className="relative flex h-1.5 w-1.5 shrink-0">
          {live && (
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-azure-400 opacity-75" />
          )}
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-azure-400" />
        </span>
        {live ? "Live · Projecting" : "Projected Outcome"}
      </p>
      <div className="grid grid-cols-2 gap-2">
        {MARKERS.map((marker, i) => (
          <MarkerTile key={marker.key} def={marker} value={metrics[marker.key]} index={i} />
        ))}
      </div>
    </motion.div>
  );
}

function MarkerTile({ def, value, index }: { def: MarkerDef; value: number; index: number }) {
  const animated = useAnimatedNumber(value, 260);
  const Icon = def.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.4, ease: EASE_OUT_EXPO, delay: index * 0.05 }}
      className="holo-tile flex flex-col gap-1 p-2.5"
    >
      <span className="flex items-center gap-1.5 text-2xs uppercase tracking-widest2 text-ink-tertiary">
        <Icon className="h-3 w-3 shrink-0 text-azure-300" strokeWidth={1.75} />
        {def.label}
      </span>
      <span className="font-mono text-base text-ink-primary" style={{ textShadow: "0 0 14px rgba(61,214,245,0.4)" }}>
        {Math.round(animated).toLocaleString("en-IN")}
        {def.unit && <span className="ml-1 text-2xs text-ink-tertiary">{def.unit}</span>}
      </span>
    </motion.div>
  );
}
