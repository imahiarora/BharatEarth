import { BellRing } from "lucide-react";
import { PageContainer } from "@/layout/PageContainer";
import { EmptyState } from "@/components/ui";
import { useLatestSimulationStore } from "@/store";
import { AlertCard } from "@/alerts/components/AlertCard";

/**
 * Reads entirely off `useLatestSimulationStore` — alerts are generated automatically (see
 * `alerts/utils/generateAlerts.ts`) the moment any module (Simulation page, AI Command Center)
 * completes a run, so this page never fetches or computes anything itself.
 */
export function AlertsPage() {
  const alerts = useLatestSimulationStore((s) => s.alerts);
  const scenarioName = useLatestSimulationStore((s) => s.scenarioName);

  if (alerts.length === 0) {
    return (
      <PageContainer
        eyebrow="Live Monitoring"
        title="Alerts"
        description="Threshold breaches and anomaly detections raised by the twin's monitoring subsystems, ranked by severity."
      >
        <EmptyState
          icon={BellRing}
          eyebrow="No Active Alerts"
          title="No alerts yet"
          description="Run a scenario from the Simulation page or the AI Command Center — any threshold breach it projects is raised here automatically."
        />
      </PageContainer>
    );
  }

  return (
    <PageContainer
      eyebrow="Live Monitoring"
      title="Alerts"
      description={`Threshold breaches and anomaly detections from the latest run — "${scenarioName}".`}
    >
      <div className="space-y-3">
        {alerts.map((alert, index) => (
          <AlertCard key={alert.id} alert={alert} index={index} />
        ))}
      </div>
    </PageContainer>
  );
}
