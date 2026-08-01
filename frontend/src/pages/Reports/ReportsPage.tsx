import { FileStack } from "lucide-react";
import { motion } from "framer-motion";
import { PageContainer } from "@/layout/PageContainer";
import { EmptyState } from "@/components/ui";
import { useLatestSimulationStore } from "@/store";
import { useMetricCatalog } from "@/simulation/hooks/useSimulationCatalogs";
import { KpiCardGrid } from "@/simulation/components/KpiCardGrid";
import { RecommendationsPanel } from "@/simulation/components/RecommendationsPanel";
import { AlertCard } from "@/alerts/components/AlertCard";

/**
 * A generated report of the latest simulation run — reads entirely off
 * `useLatestSimulationStore`, the same shared state Analytics, Alerts and the Command Center
 * dashboard read from, so this is always in sync with whichever scenario last ran anywhere in
 * the app without fetching or computing anything of its own.
 */
export function ReportsPage() {
  const result = useLatestSimulationStore((s) => s.result);
  const scenarioName = useLatestSimulationStore((s) => s.scenarioName);
  const ranAt = useLatestSimulationStore((s) => s.ranAt);
  const sustainability = useLatestSimulationStore((s) => s.sustainability);
  const recommendations = useLatestSimulationStore((s) => s.recommendations);
  const alerts = useLatestSimulationStore((s) => s.alerts);
  const metricCatalogQuery = useMetricCatalog();

  if (!result) {
    return (
      <PageContainer
        eyebrow="Intelligence Output"
        title="Reports"
        description="Generated and scheduled reports summarising twin state, simulation outcomes and regional risk posture."
      >
        <EmptyState
          icon={FileStack}
          eyebrow="No Report Yet"
          title="Run a scenario to generate a report"
          description="Every completed run — from the Simulation page or the AI Command Center — automatically generates a report here from the same shared simulation state."
        />
      </PageContainer>
    );
  }

  const baseline = result.timeline[0]?.values ?? null;
  const finalValues = result.timeline[result.timeline.length - 1]?.values ?? baseline;
  const durationMonths = Math.max(0, result.timeline.length - 1);

  return (
    <PageContainer
      eyebrow="Intelligence Output"
      title="Reports"
      description="Generated and scheduled reports summarising twin state, simulation outcomes and regional risk posture."
    >
      <div className="space-y-4">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="surface-panel flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <p className="text-readout">Simulation Report</p>
            <h3 className="mt-1 font-display text-base text-ink-primary">{scenarioName}</h3>
            <p className="mt-1 text-xs text-ink-secondary">
              Projected over {durationMonths} months · Sustainability {sustainability.toFixed(0)}/100
            </p>
          </div>
          {ranAt && (
            <p className="font-mono text-2xs uppercase tracking-widest2 text-ink-tertiary">
              Generated {new Date(ranAt).toLocaleString("en-IN")}
            </p>
          )}
        </motion.div>

        <KpiCardGrid
          catalog={metricCatalogQuery.data ?? []}
          values={finalValues ?? {}}
          baseline={baseline}
          sustainability={sustainability}
          selectedMetric={null}
          onSelectMetric={() => {}}
        />

        {alerts.length > 0 && (
          <div className="space-y-3">
            <p className="text-readout">Flagged Conditions</p>
            {alerts.map((alert, index) => (
              <AlertCard key={alert.id} alert={alert} index={index} />
            ))}
          </div>
        )}

        <RecommendationsPanel recommendations={recommendations} />
      </div>
    </PageContainer>
  );
}
