import { useState } from "react";
import { BarChart3 } from "lucide-react";
import { PageContainer } from "@/layout/PageContainer";
import { EmptyState } from "@/components/ui";
import { useLatestSimulationStore } from "@/store";
import { useMetricCatalog } from "@/simulation/hooks/useSimulationCatalogs";
import { AnalyticsDashboard } from "@/simulation/components/AnalyticsDashboard";
import type { KpiKey } from "@/simulation/components/KpiCardGrid";

/**
 * Reads entirely off `useLatestSimulationStore` — whatever scenario was last run, from either the
 * Simulation page or the AI Command Center, shows up here automatically via the exact same
 * `AnalyticsDashboard` those already use. No separate analytics data source, no re-fetch.
 */
export function AnalyticsPage() {
  const result = useLatestSimulationStore((s) => s.result);
  const scenarioName = useLatestSimulationStore((s) => s.scenarioName);
  const sustainability = useLatestSimulationStore((s) => s.sustainability);
  const recommendations = useLatestSimulationStore((s) => s.recommendations);
  const metricCatalogQuery = useMetricCatalog();
  const [selectedMetric, setSelectedMetric] = useState<KpiKey | null>("AQI");

  if (!result) {
    return (
      <PageContainer
        eyebrow="Insight & Metrics"
        title="Analytics"
        description="Trend analysis, cross-region comparisons and derived indicators computed from live twin state."
      >
        <EmptyState
          icon={BarChart3}
          eyebrow="No Simulation Run Yet"
          title="Run a scenario to populate analytics"
          description="Every completed run — from the Simulation page or the AI Command Center — automatically updates this dashboard, Alerts and AI recommendations from the same shared simulation state."
        />
      </PageContainer>
    );
  }

  return (
    <PageContainer
      eyebrow="Insight & Metrics"
      title="Analytics"
      description={`Live projections from "${scenarioName}" — updated automatically after every simulation run.`}
    >
      <AnalyticsDashboard
        result={result}
        catalog={metricCatalogQuery.data ?? []}
        sustainability={sustainability}
        selectedMetric={selectedMetric}
        onSelectMetric={setSelectedMetric}
        recommendations={recommendations}
      />
    </PageContainer>
  );
}
