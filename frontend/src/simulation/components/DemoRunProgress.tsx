import { Loader2 } from "lucide-react";
import { KpiCardGrid } from "@/simulation/components/KpiCardGrid";
import type { MetricCatalogEntry, MetricType } from "@/simulation/types";

interface DemoRunProgressProps {
  scenarioName: string;
  progress: number;
  values: Partial<Record<MetricType, number>>;
  baseline: Partial<Record<MetricType, number>> | null;
  sustainability: number;
  catalog: MetricCatalogEntry[];
}

export function DemoRunProgress({
  scenarioName,
  progress,
  values,
  baseline,
  sustainability,
  catalog,
}: DemoRunProgressProps) {
  const percent = Math.min(100, Math.max(0, Math.round(progress * 100)));

  return (
    <div className="surface-panel space-y-5 p-5">
      <div className="flex items-center gap-2">
        <Loader2 className="h-4 w-4 shrink-0 animate-spin text-saffron-400" strokeWidth={1.75} />
        <p className="text-readout truncate">Simulating "{scenarioName}"…</p>
      </div>

      <div>
        <div className="h-1.5 overflow-hidden rounded-full bg-surface-raised">
          <div
            className="h-full rounded-full bg-gradient-to-r from-saffron-500 to-saffron-300"
            style={{ width: `${percent}%` }}
          />
        </div>
        <p className="mt-1.5 font-mono text-2xs text-ink-tertiary">
          {percent}% · computing projected outcomes
        </p>
      </div>

      {/* Same animated KPI cards the finished dashboard shows (`AnalyticsDashboard`) — ticking live
          off the in-progress values instead of only appearing once the run completes. */}
      <KpiCardGrid
        catalog={catalog}
        values={values}
        baseline={baseline}
        sustainability={sustainability}
        selectedMetric={null}
        onSelectMetric={() => {}}
      />
    </div>
  );
}
