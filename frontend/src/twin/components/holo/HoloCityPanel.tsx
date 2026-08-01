import { motion } from "framer-motion";
import { Users, Car, CloudFog, Waves, Factory, Wallet, Zap, Droplets, type LucideIcon } from "lucide-react";
import { EASE_OUT_EXPO } from "@/components/motion/variants";
import { HoloMetricTile } from "@/twin/components/holo/HoloMetricTile";
import { getCityHoloMetrics, type HoloMetricKey } from "@/twin/utils/cityMetrics";
import type { ReactionLevels } from "@/twin/utils/simulationReaction";
import type { City } from "@/twin/types";

interface HoloCityPanelProps {
  city: City;
  reaction: ReactionLevels;
  /** True when driven by a live building hover rather than a marker click/selection. */
  live: boolean;
}

const ICONS: Record<HoloMetricKey, LucideIcon> = {
  population: Users,
  traffic: Car,
  aqi: CloudFog,
  floodRisk: Waves,
  carbon: Factory,
  budget: Wallet,
  energy: Zap,
  water: Droplets,
};

/**
 * The Vision-Pro/Omniverse-style HUD dashboard for a single city — a grid of eight holographic
 * metric tiles (population, traffic, AQI, flood risk, carbon, budget, energy, water) inside one
 * floating glass frame. Keyed by `city.id` from the caller so the whole grid re-mounts and
 * replays its staggered "assembly" entrance whenever the hover/selection target changes.
 */
export function HoloCityPanel({ city, reaction, live }: HoloCityPanelProps) {
  const metrics = getCityHoloMetrics(city, reaction);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.94, y: 6 }}
      transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
      className="holo-panel w-[21rem] p-4"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-readout text-azure-300/90">
            <span className="relative flex h-1.5 w-1.5 shrink-0">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-azure-400 opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-azure-400" />
            </span>
            {live ? "Live · Building Scan" : "City Telemetry"}
          </p>
          <h3 className="mt-1 truncate font-display text-sm text-ink-primary">{city.name}</h3>
        </div>
        <span className="shrink-0 rounded-full border border-azure-400/25 px-2 py-0.5 font-mono text-2xs text-azure-200/80">
          {city.tier.replace("_", " ")}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {metrics.map((metric, i) => (
          <HoloMetricTile key={metric.key} metric={metric} icon={ICONS[metric.key]} revealKey={city.id} index={i} />
        ))}
      </div>
    </motion.div>
  );
}
