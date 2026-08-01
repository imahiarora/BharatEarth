import { useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { EASE_OUT_EXPO } from "@/components/motion/variants";
import { KpiCardGrid, type KpiKey } from "@/simulation/components/KpiCardGrid";
import { MetricBarChart, type BarChartEntry } from "@/simulation/components/MetricBarChart";
import { TimelineChart } from "@/simulation/components/TimelineChart";
import { RecommendationsPanel } from "@/simulation/components/RecommendationsPanel";
import { computeSustainabilityScore } from "@/simulation/utils/sustainability";
import type { MetricCatalogEntry, MetricSnapshot, MetricType, SimulationResult } from "@/simulation/types";

const BAR_CHART_METRICS: MetricType[] = [
  "AQI",
  "FLOOD_RISK",
  "CARBON",
  "TRAFFIC",
  "ENERGY",
  "BUDGET",
  "POPULATION",
];

const SUSTAINABILITY_METRIC = "SUSTAINABILITY" as MetricType;
const SUSTAINABILITY_CATALOG_ENTRY: MetricCatalogEntry = {
  id: SUSTAINABILITY_METRIC,
  displayName: "Sustainability Score",
  unit: "index (0-100)",
  higherIsBetter: true,
};

interface AnalyticsDashboardProps {
  result: SimulationResult;
  catalog: MetricCatalogEntry[];
  sustainability: number;
  selectedMetric: KpiKey | null;
  onSelectMetric: (metric: KpiKey) => void;
  recommendations: string[];
}

/**
 * The floating glassmorphism analytics dashboard shown once a Demo Mode run completes: animated
 * KPI cards (reused from the in-progress view), a percent-change bar chart, the existing line
 * chart for whichever metric is selected, and a typing AI recommendations panel. Every piece here
 * is either an existing component reused as-is (`TimelineChart`, `RecommendationsPanel`) or a
 * sibling of the in-progress `KpiCardGrid` — no new page, no new route, no backend touched.
 */
export function AnalyticsDashboard({
  result,
  catalog,
  sustainability,
  selectedMetric,
  onSelectMetric,
  recommendations,
}: AnalyticsDashboardProps) {
  const catalogWithSustainability = useMemo(
    () => [...catalog, SUSTAINABILITY_CATALOG_ENTRY],
    [catalog]
  );

  const baseline = result.timeline[0]?.values;
  const finalValues = result.timeline[result.timeline.length - 1]?.values ?? baseline;

  const barEntries = useMemo<BarChartEntry[]>(() => {
    const catalogById = new Map(catalog.map((c) => [c.id, c]));
    const entries: BarChartEntry[] = BAR_CHART_METRICS.map((metric) => {
      const delta = result.summary.find((d) => d.metric === metric);
      const meta = catalogById.get(metric);
      const percentChange = delta?.percentChange ?? 0;
      const isImprovement = meta ? (meta.higherIsBetter ? percentChange >= 0 : percentChange <= 0) : true;
      return { key: metric, label: meta?.displayName ?? metric, percentChange, isImprovement };
    });
    entries.push({
      key: "SUSTAINABILITY",
      label: "Sustainability",
      percentChange: sustainability - 50,
      isImprovement: sustainability >= 50,
    });
    return entries;
  }, [catalog, result.summary, sustainability]);

  // The line chart only knows about real backend `MetricType`s — when "Sustainability" is
  // selected, build an equivalent per-month series client-side (same formula as the live-ticking
  // KPI card) so `TimelineChart` can be reused completely unmodified.
  const sustainabilityTimeline = useMemo<MetricSnapshot[]>(() => {
    if (!baseline) return [];
    return result.timeline.map((snapshot) => ({
      month: snapshot.month,
      values: { ...snapshot.values, [SUSTAINABILITY_METRIC]: computeSustainabilityScore(snapshot.values, baseline) },
    }));
  }, [result.timeline, baseline]);

  const chartTimeline = selectedMetric === "SUSTAINABILITY" ? sustainabilityTimeline : result.timeline;
  const chartMetric = (selectedMetric ?? "AQI") as MetricType;
  const chartCatalogEntry = catalogWithSustainability.find((m) => m.id === chartMetric);

  return (
    <div className="space-y-4">
      <KpiCardGrid
        catalog={catalog}
        values={finalValues ?? {}}
        baseline={baseline ?? null}
        sustainability={sustainability}
        selectedMetric={selectedMetric}
        onSelectMetric={onSelectMetric}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <MetricBarChart entries={barEntries} />
        <AnimatePresence mode="wait">
          {selectedMetric && chartTimeline.length > 0 && (
            <motion.div
              key={chartMetric}
              initial={{ opacity: 0, scale: 0.97, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
            >
              <TimelineChart timeline={chartTimeline} metric={chartMetric} catalogEntry={chartCatalogEntry} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <RecommendationsPanel recommendations={recommendations} />
    </div>
  );
}
