import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export interface BarChartEntry {
  key: string;
  label: string;
  /** Percentage points; sign determines bar direction/color via `isImprovement`. */
  percentChange: number;
  isImprovement: boolean;
}

interface MetricBarChartProps {
  entries: BarChartEntry[];
}

/** Bars saturate at this percent-change magnitude — matches `KpiCardGrid`'s ring saturation so the
 * two visualizations read consistently for the same underlying number. */
const BAR_SATURATION_PERCENT = 30;

/** A compact horizontal percent-change bar chart for the seven headline KPIs — the "at a glance,
 * which way did everything move" companion to the line chart's "how did one metric move over
 * time." Plain SVG-free divs (a percentage width transition) rather than a charting library. */
export function MetricBarChart({ entries }: MetricBarChartProps) {
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    setRevealed(false);
    const frame = requestAnimationFrame(() => setRevealed(true));
    return () => cancelAnimationFrame(frame);
  }, [entries]);

  return (
    <div className="surface-panel space-y-3 p-4">
      <p className="text-readout">Impact by Metric</p>
      <div className="space-y-2.5">
        {entries.map((entry) => {
          const magnitude = Math.min(1, Math.abs(entry.percentChange) / BAR_SATURATION_PERCENT);
          return (
            <div key={entry.key} className="flex items-center gap-3">
              <span className="w-28 shrink-0 truncate text-2xs text-ink-secondary">{entry.label}</span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-raised">
                <div
                  className={cn(
                    "h-full rounded-full",
                    entry.isImprovement
                      ? "bg-gradient-to-r from-signal-green/60 to-signal-green"
                      : "bg-gradient-to-r from-signal-red/60 to-signal-red"
                  )}
                  style={{
                    width: revealed ? `${magnitude * 100}%` : "0%",
                    transition: "width 0.8s cubic-bezier(0.16,1,0.3,1)",
                  }}
                />
              </div>
              <span
                className={cn(
                  "w-14 shrink-0 text-right font-mono text-2xs",
                  entry.isImprovement ? "text-signal-green" : "text-signal-red"
                )}
              >
                {entry.percentChange >= 0 ? "+" : ""}
                {entry.percentChange.toFixed(1)}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
