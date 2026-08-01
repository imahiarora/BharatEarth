import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Plus, Boxes, History } from "lucide-react";
import { PageContainer } from "@/layout/PageContainer";
import { PageLoader } from "@/components/feedback/PageLoader";
import { Button, EmptyState } from "@/components/ui";
import { staggerContainer } from "@/components/motion/variants";
import { toast, useSimulationSceneStore, useLatestSimulationStore } from "@/store";
import { ApiError } from "@/api";
import { useScenarios } from "@/simulation/hooks/useScenarios";
import { useMetricCatalog, useInterventionCatalog } from "@/simulation/hooks/useSimulationCatalogs";
import { useSimulationHistory } from "@/simulation/hooks/useSimulationHistory";
import { useDemoRun } from "@/simulation/hooks/useDemoRun";
import { useRegions } from "@/twin/hooks/useRegions";
import { deleteScenario, runScenario } from "@/simulation/api/scenarioMutations";
import { ScenarioCard } from "@/simulation/components/ScenarioCard";
import { ScenarioForm } from "@/simulation/components/ScenarioForm";
import { DemoRunProgress } from "@/simulation/components/DemoRunProgress";
import { AnalyticsDashboard } from "@/simulation/components/AnalyticsDashboard";
import { DigitalTwinPreview } from "@/simulation/components/DigitalTwinPreview";
import type { KpiKey } from "@/simulation/components/KpiCardGrid";
import type { HoloMetrics } from "@/simulation/components/HoloMarkerPanel";
import type { Scenario } from "@/simulation/types";

export function SimulationPage() {
  const scenariosQuery = useScenarios();
  const regionsQuery = useRegions();
  const metricCatalogQuery = useMetricCatalog();
  const interventionCatalogQuery = useInterventionCatalog();
  const demoRun = useDemoRun();

  const [selectedScenario, setSelectedScenario] = useState<Scenario | null>(null);
  const [selectedMetric, setSelectedMetric] = useState<KpiKey | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const historyQuery = useSimulationHistory(selectedScenario?.id);

  const regions = useMemo(() => regionsQuery.data ?? [], [regionsQuery.data]);
  const regionNameById = useMemo(() => new Map(regions.map((r) => [r.id, r.name])), [regions]);
  const scenarios = useMemo(() => scenariosQuery.data ?? [], [scenariosQuery.data]);
  const metricCatalog = useMemo(() => metricCatalogQuery.data ?? [], [metricCatalogQuery.data]);
  const interventionCatalog = useMemo(
    () => interventionCatalogQuery.data ?? [],
    [interventionCatalogQuery.data]
  );

  // Feeds the 3D preview's floating holographic markers — `null` while idle (nothing to show yet),
  // otherwise the live-ticking (or settled) values for the five headline metrics.
  const holoMetrics: HoloMetrics | null =
    demoRun.phase === "idle"
      ? null
      : {
          aqi: demoRun.values.AQI ?? 0,
          traffic: demoRun.values.TRAFFIC ?? 0,
          energy: demoRun.values.ENERGY ?? 0,
          water: demoRun.values.WATER ?? 0,
          emissions: demoRun.values.CARBON ?? 0,
        };

  const handleRun = async (scenario: Scenario) => {
    setSelectedScenario(scenario);
    // Demo Mode: the result is fetched (fallback-safe, never throws) then revealed over ~9s as a
    // progress bar and live-ticking metric tiles instead of snapping straight to final numbers.
    const runResult = await demoRun.run(scenario, () => runScenario(scenario));
    setSelectedMetric("AQI");
    // Makes the persistent 3D twin react to this run — see `store/useSimulationSceneStore.ts`.
    useSimulationSceneStore.getState().setReactionFromResult(runResult, scenario.name);
    // Shares this run with every other module (Analytics, Alerts, Command Center KPIs, AI
    // recommendations) — see `store/useLatestSimulationStore.ts`.
    useLatestSimulationStore.getState().setLatestSimulation(runResult, {
      scenarioName: scenario.name,
      budgetCapInrCrore: scenario.budgetCapInrCrore,
    });
    toast.success("Simulation complete", `${scenario.name} projected over ${scenario.durationMonths} months`);
    void historyQuery.refetch();
  };

  const handleDelete = async (scenario: Scenario) => {
    try {
      await deleteScenario(scenario.id);
      toast.success("Scenario deleted", scenario.name);
      if (selectedScenario?.id === scenario.id) {
        setSelectedScenario(null);
        demoRun.reset();
      }
      void scenariosQuery.refetch();
    } catch (error) {
      const message = ApiError.isApiError(error) ? error.message : "Could not delete this scenario.";
      toast.error("Delete failed", message);
    }
  };

  if (scenariosQuery.isLoading || regionsQuery.isLoading) {
    return (
      <PageContainer eyebrow="Scenario Modelling" title="Simulation">
        <PageLoader label="Loading simulation engine" />
      </PageContainer>
    );
  }

  return (
    <PageContainer
      eyebrow="Scenario Modelling"
      title="Simulation"
      description="Run deterministic, formula-driven projections of AQI, flood risk, carbon, traffic, energy, water, budget, green cover, population, citizen happiness and infrastructure — no AI in the loop, same inputs always produce the same outputs."
      actions={
        <Button size="sm" leftIcon={<Plus className="h-3.5 w-3.5" />} onClick={() => setIsFormOpen(true)}>
          New Scenario
        </Button>
      }
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[320px_1fr]">
        <div>
          <p className="text-readout mb-3">Scenarios</p>
          {scenarios.length === 0 ? (
            <EmptyState
              icon={Boxes}
              eyebrow="No Scenarios Yet"
              title="No simulation scenarios configured"
              description="Create a scenario to start projecting infrastructure outcomes."
            />
          ) : (
            <motion.div initial="initial" animate="animate" variants={staggerContainer} className="space-y-3">
              {scenarios.map((scenario) => (
                <ScenarioCard
                  key={scenario.id}
                  scenario={scenario}
                  regionName={regionNameById.get(scenario.regionId)}
                  isSelected={selectedScenario?.id === scenario.id}
                  isRunning={demoRun.phase === "running" && demoRun.scenario?.id === scenario.id}
                  onSelect={() => setSelectedScenario(scenario)}
                  onRun={() => void handleRun(scenario)}
                  onDelete={() => void handleDelete(scenario)}
                />
              ))}
            </motion.div>
          )}

          {selectedScenario && (
            <div className="mt-6">
              <p className="text-readout mb-3 flex items-center gap-1.5">
                <History className="h-3 w-3" /> Run History
              </p>
              {historyQuery.isLoading ? (
                <p className="text-xs text-ink-tertiary">Loading…</p>
              ) : (historyQuery.data ?? []).length === 0 ? (
                <p className="text-xs text-ink-tertiary">No past runs for this scenario yet.</p>
              ) : (
                <div className="space-y-1.5">
                  {(historyQuery.data ?? []).map((entry) => (
                    <div key={entry.id} className="surface-panel px-3 py-2 text-2xs text-ink-secondary">
                      {new Date(entry.ranAt).toLocaleString("en-IN")}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <DigitalTwinPreview phase={demoRun.phase} metrics={holoMetrics} />

          {demoRun.phase === "running" ? (
            <DemoRunProgress
              scenarioName={demoRun.scenario?.name ?? ""}
              progress={demoRun.progress}
              values={demoRun.values}
              baseline={demoRun.baseline}
              sustainability={demoRun.sustainability}
              catalog={metricCatalog}
            />
          ) : demoRun.phase === "done" && demoRun.result ? (
            <AnalyticsDashboard
              result={demoRun.result}
              catalog={metricCatalog}
              sustainability={demoRun.sustainability}
              selectedMetric={selectedMetric}
              onSelectMetric={setSelectedMetric}
              recommendations={demoRun.recommendations}
            />
          ) : (
            <EmptyState
              icon={Boxes}
              eyebrow="No Results Yet"
              title="Run a scenario to see projected outcomes"
              description="Select a scenario on the left and press run — outcomes are computed by the deterministic engine and revealed live."
            />
          )}
        </div>
      </div>

      <ScenarioForm
        isOpen={isFormOpen}
        regions={regions}
        interventionCatalog={interventionCatalog}
        onClose={() => setIsFormOpen(false)}
        onCreated={() => {
          setIsFormOpen(false);
          void scenariosQuery.refetch();
        }}
      />
    </PageContainer>
  );
}
