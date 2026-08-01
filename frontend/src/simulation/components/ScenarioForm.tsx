import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus, Save, Trash2, X } from "lucide-react";
import { Button, IconButton } from "@/components/ui";
import { toast } from "@/store";
import { ApiError } from "@/api";
import { createScenario } from "@/simulation/api/scenarioMutations";
import type { InterventionCatalogEntry, InterventionEntry, ScenarioInput } from "@/simulation/types";
import type { Region } from "@/twin/types";

interface ScenarioFormProps {
  isOpen: boolean;
  regions: Region[];
  interventionCatalog: InterventionCatalogEntry[];
  onClose: () => void;
  onCreated: () => void;
}

const EMPTY_INTERVENTION: InterventionEntry = {
  type: "METRO_EXPANSION",
  intensity: 50,
  startMonth: 0,
  durationMonths: 12,
};

export function ScenarioForm({
  isOpen,
  regions,
  interventionCatalog,
  onClose,
  onCreated,
}: ScenarioFormProps) {
  const [name, setName] = useState("");
  const [regionId, setRegionId] = useState("");
  const [durationMonths, setDurationMonths] = useState(36);
  const [budgetCap, setBudgetCap] = useState<number | "">("");
  const [interventions, setInterventions] = useState<InterventionEntry[]>([{ ...EMPTY_INTERVENTION }]);
  const [isSaving, setIsSaving] = useState(false);

  const reset = () => {
    setName("");
    setRegionId("");
    setDurationMonths(36);
    setBudgetCap("");
    setInterventions([{ ...EMPTY_INTERVENTION }]);
  };

  const updateIntervention = (index: number, patch: Partial<InterventionEntry>) => {
    setInterventions((prev) => prev.map((entry, i) => (i === index ? { ...entry, ...patch } : entry)));
  };

  const handleSave = async () => {
    if (!name || !regionId) {
      toast.warning("Missing fields", "Name and region are required.");
      return;
    }

    const input: ScenarioInput = {
      name,
      regionId,
      durationMonths,
      budgetCapInrCrore: budgetCap === "" ? null : budgetCap,
      interventions,
    };

    setIsSaving(true);
    try {
      await createScenario(input);
      toast.success("Scenario created", name);
      reset();
      onCreated();
    } catch (error) {
      const message = ApiError.isApiError(error) ? error.message : "Could not create this scenario.";
      toast.error("Save failed", message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-void/70 backdrop-blur-sm"
          />
          <motion.div
            initial={{ x: 420 }}
            animate={{ x: 0 }}
            exit={{ x: 420 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-line bg-surface"
          >
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div>
                <p className="text-readout">New Scenario</p>
                <h2 className="mt-1 font-display text-base text-ink-primary">Configure Simulation</h2>
              </div>
              <IconButton label="Close panel" onClick={onClose}>
                <X className="h-4 w-4" />
              </IconButton>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
              <Field label="Name">
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Scenario name"
                  className="w-full rounded-sm border border-line-strong bg-surface-raised px-3 py-2 text-sm text-ink-primary outline-none focus:border-saffron-400/50"
                />
              </Field>

              <Field label="Region">
                <select
                  value={regionId}
                  onChange={(e) => setRegionId(e.target.value)}
                  className="w-full rounded-sm border border-line-strong bg-surface-raised px-3 py-2 text-sm text-ink-primary outline-none focus:border-saffron-400/50"
                >
                  <option value="" disabled>
                    Select a region…
                  </option>
                  {regions.map((region) => (
                    <option key={region.id} value={region.id}>
                      {region.name}
                    </option>
                  ))}
                </select>
              </Field>

              <div className="grid grid-cols-2 gap-3">
                <Field label="Duration (months)">
                  <input
                    type="number"
                    min={1}
                    max={240}
                    value={durationMonths}
                    onChange={(e) => setDurationMonths(Number(e.target.value))}
                    className="w-full rounded-sm border border-line-strong bg-surface-raised px-3 py-2 text-sm text-ink-primary outline-none focus:border-saffron-400/50"
                  />
                </Field>
                <Field label="Budget Cap (₹ crore)">
                  <input
                    type="number"
                    min={0}
                    value={budgetCap}
                    onChange={(e) => setBudgetCap(e.target.value === "" ? "" : Number(e.target.value))}
                    placeholder="Optional"
                    className="w-full rounded-sm border border-line-strong bg-surface-raised px-3 py-2 text-sm text-ink-primary outline-none focus:border-saffron-400/50"
                  />
                </Field>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-readout">Interventions</span>
                  <button
                    type="button"
                    onClick={() => setInterventions((prev) => [...prev, { ...EMPTY_INTERVENTION }])}
                    className="flex items-center gap-1 font-mono text-2xs uppercase tracking-widest2 text-saffron-400 hover:text-saffron-300"
                  >
                    <Plus className="h-3 w-3" /> Add
                  </button>
                </div>

                <div className="space-y-3">
                  {interventions.map((entry, index) => (
                    <div key={index} className="rounded-sm border border-line-strong bg-surface-raised p-3">
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <select
                          value={entry.type}
                          onChange={(e) =>
                            updateIntervention(index, { type: e.target.value as InterventionEntry["type"] })
                          }
                          className="w-full rounded-sm border border-line-strong bg-surface px-2 py-1.5 text-xs text-ink-primary outline-none"
                        >
                          {interventionCatalog.map((option) => (
                            <option key={option.id} value={option.id}>
                              {option.displayName}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          aria-label="Remove intervention"
                          onClick={() => setInterventions((prev) => prev.filter((_, i) => i !== index))}
                          className="shrink-0 rounded-xs p-1 text-ink-tertiary hover:text-signal-red"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        <MiniField label={`Intensity ${entry.intensity}%`}>
                          <input
                            type="range"
                            min={0}
                            max={100}
                            value={entry.intensity}
                            onChange={(e) => updateIntervention(index, { intensity: Number(e.target.value) })}
                            className="w-full accent-saffron-500"
                          />
                        </MiniField>
                        <MiniField label="Start (mo)">
                          <input
                            type="number"
                            min={0}
                            value={entry.startMonth}
                            onChange={(e) =>
                              updateIntervention(index, { startMonth: Number(e.target.value) })
                            }
                            className="w-full rounded-sm border border-line-strong bg-surface px-2 py-1 text-xs text-ink-primary outline-none"
                          />
                        </MiniField>
                        <MiniField label="Ramp (mo)">
                          <input
                            type="number"
                            min={1}
                            value={entry.durationMonths}
                            onChange={(e) =>
                              updateIntervention(index, { durationMonths: Number(e.target.value) })
                            }
                            className="w-full rounded-sm border border-line-strong bg-surface px-2 py-1 text-xs text-ink-primary outline-none"
                          />
                        </MiniField>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <p className="text-2xs leading-relaxed text-ink-tertiary">
                Saving a scenario requires an authenticated ADMIN session — without one the API correctly
                returns 401/403. Running an existing scenario, however, is public.
              </p>
            </div>

            <div className="border-t border-line px-5 py-4">
              <Button
                variant="primary"
                size="sm"
                fullWidth
                isLoading={isSaving}
                onClick={handleSave}
                leftIcon={<Save className="h-3.5 w-3.5" />}
              >
                Create Scenario
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="text-readout mb-1.5 block">{label}</span>
      {children}
    </label>
  );
}

function MiniField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block truncate font-mono text-[9px] uppercase tracking-widest2 text-ink-tertiary">
        {label}
      </span>
      {children}
    </label>
  );
}
