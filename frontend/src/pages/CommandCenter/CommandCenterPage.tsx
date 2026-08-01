import { useState } from "react";
import { motion } from "framer-motion";
import { Wifi, WifiOff } from "lucide-react";
import { PageContainer } from "@/layout/PageContainer";
import { Badge } from "@/components/ui";
import { useClock } from "@/hooks";
import { useLatestSimulationStore, useSystemStore } from "@/store";
import { useMetricCatalog } from "@/simulation/hooks/useSimulationCatalogs";
import { AnalyticsDashboard } from "@/simulation/components/AnalyticsDashboard";
import type { KpiKey } from "@/simulation/components/KpiCardGrid";
import { formatISTClock, formatMissionDate } from "@/lib/utils";

/**
 * The landing route is deliberately minimal chrome-wise — the 3D city behind this panel *is* the
 * command center, and navigation lives permanently in the floating dock — but the panel itself is
 * the app's dashboard: a compact status HUD, then the exact same floating KPI/chart/recommendations
 * dashboard the Simulation and Analytics pages show, all reading off whichever simulation last ran
 * anywhere in the app (see `store/useLatestSimulationStore.ts`). This page never runs anything
 * itself — it only ever displays what already ran, and updates automatically when it changes.
 */
export function CommandCenterPage() {
  const now = useClock();
  const isOnline = useSystemStore((s) => s.isOnline);
  const status = useSystemStore((s) => s.status);
  const latestResult = useLatestSimulationStore((s) => s.result);
  const scenarioName = useLatestSimulationStore((s) => s.scenarioName);
  const sustainability = useLatestSimulationStore((s) => s.sustainability);
  const recommendations = useLatestSimulationStore((s) => s.recommendations);
  const metricCatalogQuery = useMetricCatalog();
  const [selectedMetric, setSelectedMetric] = useState<KpiKey | null>("AQI");

  return (
    <PageContainer
      eyebrow="Mission Overview"
      title="Command Center"
      description="Bharat Earth's national digital twin — orbit and zoom the city directly, or open a module from the dock."
      actions={
        <Badge tone={status === "online" ? "green" : "red"} dot>
          {status}
        </Badge>
      }
    >
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col gap-4 rounded-lg border border-white/10 bg-white/[0.03] p-5 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex items-center gap-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-md border border-white/10 bg-white/[0.04]">
            {isOnline ? (
              <Wifi className="h-5 w-5 text-signal-green" strokeWidth={1.6} />
            ) : (
              <WifiOff className="h-5 w-5 text-signal-red" strokeWidth={1.6} />
            )}
          </div>
          <div>
            <p className="text-readout">Connectivity</p>
            <p className="mt-0.5 font-display text-sm text-ink-primary">
              {isOnline ? "Link nominal — services reachable" : "Link lost — operating offline"}
            </p>
          </div>
        </div>

        <div className="hidden h-10 w-px bg-white/10 sm:block" />

        <div className="flex items-center gap-6">
          <div>
            <p className="text-readout">IST Time</p>
            <p className="mt-0.5 font-mono text-lg tabular-nums text-ink-primary">{formatISTClock(now)}</p>
          </div>
          <div>
            <p className="text-readout">Date</p>
            <p className="mt-0.5 font-mono text-lg text-ink-primary">{formatMissionDate(now)}</p>
          </div>
        </div>
      </motion.div>

      {latestResult && (
        <motion.div
          initial={{ opacity: 0, y: 10, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45, delay: 0.08 }}
          className="mt-4 space-y-3"
        >
          <div className="flex items-center justify-between">
            <p className="text-readout">Latest Simulation</p>
            <span className="truncate font-mono text-2xs text-ink-tertiary">{scenarioName}</span>
          </div>
          <AnalyticsDashboard
            result={latestResult}
            catalog={metricCatalogQuery.data ?? []}
            sustainability={sustainability}
            selectedMetric={selectedMetric}
            onSelectMetric={setSelectedMetric}
            recommendations={recommendations}
          />
        </motion.div>
      )}
    </PageContainer>
  );
}
