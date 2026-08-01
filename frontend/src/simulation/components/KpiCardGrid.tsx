import { motion } from "framer-motion";
import { ArrowDown, ArrowUp, Minus } from "lucide-react";
import { cn } from "@/lib/utils";
import { EASE_OUT_EXPO } from "@/components/motion/variants";
import { formatMetricValue } from "@/simulation/components/MetricSummaryGrid";
import { CircularProgress } from "@/simulation/components/CircularProgress";
import type { MetricCatalogEntry, MetricType } from "@/simulation/types";

export type KpiKey = MetricType | "SUSTAINABILITY";

/** The eight headline KPIs the dashboard always shows, in display order (plus Sustainability,
 * appended below since it's a derived score rather than a real backend `MetricType`). */
const KPI_METRICS: MetricType[] = ["AQI", "FLOOD_RISK", "CARBON", "TRAFFIC", "ENERGY", "BUDGET", "POPULATION"];

/** Ring fill saturates at this percent-change magnitude — a metric that's swung by ±30% or more
 * reads as "fully lit," rather than needing per-metric domain-specific bounds. */
const RING_SATURATION_PERCENT = 30;

interface KpiCardGridProps {
  catalog: MetricCatalogEntry[];
  values: Partial<Record<MetricType, number>>;
  baseline: Partial<Record<MetricType, number>> | null;
  sustainability: number;
  selectedMetric: KpiKey | null;
  onSelectMetric: (metric: KpiKey) => void;
}

export function KpiCardGrid({
  catalog,
  values,
  baseline,
  sustainability,
  selectedMetric,
  onSelectMetric,
}: KpiCardGridProps) {
  const catalogById = new Map(catalog.map((c) => [c.id, c]));

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {KPI_METRICS.map((metric, index) => {
        const meta = catalogById.get(metric);
        const current = values[metric];
        const base = baseline?.[metric];
        const percentChange = base ? ((current ?? base) - base) / base : 0;
        return (
          <KpiCard
            key={metric}
            index={index}
            label={meta?.displayName ?? metric}
            value={current ?? 0}
            unit={meta?.unit ?? ""}
            percentChange={percentChange * 100}
            isImprovement={meta ? (meta.higherIsBetter ? percentChange >= 0 : percentChange <= 0) : true}
            isSelected={selectedMetric === metric}
            onClick={() => onSelectMetric(metric)}
          />
        );
      })}

      <KpiCard
        index={KPI_METRICS.length}
        label="Sustainability Score"
        value={sustainability}
        unit="index (0-100)"
        percentChange={sustainability - 50}
        isImprovement={sustainability >= 50}
        isSelected={selectedMetric === "SUSTAINABILITY"}
        onClick={() => onSelectMetric("SUSTAINABILITY")}
        ringValue={sustainability / 100}
      />
    </div>
  );
}

interface KpiCardProps {
  label: string;
  value: number;
  unit: string;
  /** Percentage points, e.g. 12.4 for +12.4%. */
  percentChange: number;
  isImprovement: boolean;
  isSelected: boolean;
  onClick: () => void;
  /** Overrides the default magnitude-of-change ring fill — used for Sustainability's own natural
   * 0-100 scale. */
  ringValue?: number;
  /** Position in the grid — staggers this card's one-time mount animation, not its per-frame
   * value ticking (that's driven by `value` itself, already eased upstream). */
  index?: number;
}

function KpiCard({
  label,
  value,
  unit,
  percentChange,
  isImprovement,
  isSelected,
  onClick,
  ringValue,
  index = 0,
}: KpiCardProps) {
  // `value` already arrives eased frame-by-frame from `useDemoRun` while running (and settles once
  // done) — no second tween needed on top; layering `useAnimatedNumber` here as well would run a
  // separate rAF loop per card (×7) fighting the same 60fps updates for no visible benefit.
  const displayValue = value;
  const isFlat = Math.abs(percentChange) < 0.05;
  const TrendIcon = isFlat ? Minus : percentChange >= 0 ? ArrowUp : ArrowDown;
  const ring = ringValue ?? Math.min(1, Math.abs(percentChange) / RING_SATURATION_PERCENT);

  return (
    <motion.button
      type="button"
      layout
      onClick={onClick}
      initial={{ opacity: 0, y: 14, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.4, ease: EASE_OUT_EXPO, delay: index * 0.04 }}
      className={cn(
        "surface-panel card-float flex items-center gap-3 p-3.5 text-left transition-colors duration-300",
        isSelected ? "border-saffron-400/50" : "hover:border-line-strong"
      )}
    >
      <CircularProgress value={ring} tone={isFlat ? "azure" : isImprovement ? "green" : "red"} />
      <div className="min-w-0 flex-1">
        <p className="text-readout truncate">{label}</p>
        <p className="font-display text-lg text-ink-primary tabular-nums">{formatMetricValue(displayValue, unit)}</p>
        <div
          className={cn(
            "flex items-center gap-1 font-mono text-2xs",
            isFlat ? "text-ink-tertiary" : isImprovement ? "text-signal-green" : "text-signal-red"
          )}
        >
          <TrendIcon className="h-3 w-3" strokeWidth={2} />
          {Math.abs(percentChange).toFixed(1)}%
        </div>
      </div>
    </motion.button>
  );
}
