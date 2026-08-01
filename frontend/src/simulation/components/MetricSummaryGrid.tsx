import { ArrowDown, ArrowUp, Minus } from "lucide-react";
import { cn } from "@/lib/utils";
import type { MetricCatalogEntry, MetricDelta } from "@/simulation/types";

interface MetricSummaryGridProps {
  summary: MetricDelta[];
  catalog: MetricCatalogEntry[];
  selectedMetric: string | null;
  onSelectMetric: (metric: string) => void;
}

export function formatMetricValue(value: number, unit: string): string {
  if (unit === "residents" || unit === "people")
    return new Intl.NumberFormat("en-IN", { notation: "compact" }).format(value);
  if (unit === "INR crore" || unit === "INR Cr")
    return `₹${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(value)}`;
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 1 }).format(value);
}

export function MetricSummaryGrid({
  summary,
  catalog,
  selectedMetric,
  onSelectMetric,
}: MetricSummaryGridProps) {
  const catalogById = new Map(catalog.map((c) => [c.id, c]));

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {summary.map((delta) => {
        const meta = catalogById.get(delta.metric);
        const isImprovement = meta
          ? meta.higherIsBetter
            ? delta.absoluteChange >= 0
            : delta.absoluteChange <= 0
          : true;
        const isFlat = Math.abs(delta.percentChange) < 0.05;
        const TrendIcon = isFlat ? Minus : delta.absoluteChange >= 0 ? ArrowUp : ArrowDown;

        return (
          <button
            key={delta.metric}
            type="button"
            onClick={() => onSelectMetric(delta.metric)}
            className={cn(
              "surface-panel card-float flex flex-col gap-2 p-3.5 text-left transition-colors duration-300",
              selectedMetric === delta.metric ? "border-saffron-400/50" : "hover:border-line-strong"
            )}
          >
            <p className="text-readout truncate">{meta?.displayName ?? delta.metric}</p>
            <p className="font-display text-lg text-ink-primary">
              {formatMetricValue(delta.finalValue, meta?.unit ?? "")}
            </p>
            <div
              className={cn(
                "flex items-center gap-1 font-mono text-2xs",
                isFlat ? "text-ink-tertiary" : isImprovement ? "text-signal-green" : "text-signal-red"
              )}
            >
              <TrendIcon className="h-3 w-3" strokeWidth={2} />
              {Math.abs(delta.percentChange).toFixed(1)}%
            </div>
          </button>
        );
      })}
    </div>
  );
}
