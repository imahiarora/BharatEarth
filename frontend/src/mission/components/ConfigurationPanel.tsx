import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, Trash2, Save } from "lucide-react";
import { Button, IconButton } from "@/components/ui";
import { toast } from "@/store";
import { ApiError } from "@/api";
import { createProject, deleteProject, updateProject } from "@/mission/api/projectMutations";
import {
  PROJECT_STATUSES,
  PROJECT_TYPES,
  type Project,
  type ProjectInput,
  type ProjectStatus,
  type ProjectType,
} from "@/mission/types";
import { PROJECT_TYPE_META, PROJECT_STATUS_META } from "@/mission/components/projectMeta";
import type { Region } from "@/twin/types";

interface ConfigurationPanelProps {
  project: Project | null;
  isCreating: boolean;
  regions: Region[];
  onClose: () => void;
  onSaved: () => void;
  onDeleted: () => void;
}

const EMPTY_FORM: ProjectInput = {
  name: "",
  type: "METRO",
  status: "PLANNED",
  regionId: "",
  budgetInrCrore: null,
  progressPercent: 0,
  startDate: null,
  estimatedCompletionDate: null,
  description: "",
};

function toFormState(project: Project | null): ProjectInput {
  if (!project) return EMPTY_FORM;
  return {
    name: project.name,
    type: project.type,
    status: project.status,
    regionId: project.regionId,
    districtId: project.districtId,
    description: project.description ?? "",
    budgetInrCrore: project.budgetInrCrore,
    progressPercent: project.progressPercent,
    startDate: project.startDate,
    estimatedCompletionDate: project.estimatedCompletionDate,
  };
}

export function ConfigurationPanel({
  project,
  isCreating,
  regions,
  onClose,
  onSaved,
  onDeleted,
}: ConfigurationPanelProps) {
  const isOpen = isCreating || project !== null;
  const [form, setForm] = useState<ProjectInput>(toFormState(project));
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    setForm(toFormState(project));
  }, [project, isCreating]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      if (project) {
        await updateProject(project.id, form);
        toast.success("Mission updated", form.name);
      } else {
        await createProject(form);
        toast.success("Mission created", form.name);
      }
      onSaved();
    } catch (error) {
      const message = ApiError.isApiError(error) ? error.message : "Could not save this mission.";
      toast.error("Save failed", message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!project) return;
    setIsDeleting(true);
    try {
      await deleteProject(project.id);
      toast.success("Mission deleted", project.name);
      onDeleted();
    } catch (error) {
      const message = ApiError.isApiError(error) ? error.message : "Could not delete this mission.";
      toast.error("Delete failed", message);
    } finally {
      setIsDeleting(false);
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
            initial={{ x: 380 }}
            animate={{ x: 0 }}
            exit={{ x: 380 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-sm flex-col border-l border-line bg-surface"
          >
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div>
                <p className="text-readout">{project ? "Configure Mission" : "New Mission"}</p>
                <h2 className="mt-1 font-display text-base text-ink-primary">
                  {project?.name ?? "Untitled Project"}
                </h2>
              </div>
              <IconButton label="Close panel" onClick={onClose}>
                <X className="h-4 w-4" />
              </IconButton>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
              <Field label="Name">
                <input
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  className="w-full rounded-sm border border-line-strong bg-surface-raised px-3 py-2 text-sm text-ink-primary outline-none focus:border-saffron-400/50"
                  placeholder="Project name"
                />
              </Field>

              <div className="grid grid-cols-2 gap-3">
                <Field label="Type">
                  <select
                    value={form.type}
                    onChange={(e) => setForm((f) => ({ ...f, type: e.target.value as ProjectType }))}
                    className="w-full rounded-sm border border-line-strong bg-surface-raised px-3 py-2 text-sm text-ink-primary outline-none focus:border-saffron-400/50"
                  >
                    {PROJECT_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {PROJECT_TYPE_META[type].label}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Status">
                  <select
                    value={form.status}
                    onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as ProjectStatus }))}
                    className="w-full rounded-sm border border-line-strong bg-surface-raised px-3 py-2 text-sm text-ink-primary outline-none focus:border-saffron-400/50"
                  >
                    {PROJECT_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {PROJECT_STATUS_META[status].label}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>

              <Field label="Region">
                <select
                  value={form.regionId}
                  onChange={(e) => setForm((f) => ({ ...f, regionId: e.target.value }))}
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
                <Field label="Budget (₹ crore)">
                  <input
                    type="number"
                    min={0}
                    value={form.budgetInrCrore ?? ""}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        budgetInrCrore: e.target.value === "" ? null : Number(e.target.value),
                      }))
                    }
                    className="w-full rounded-sm border border-line-strong bg-surface-raised px-3 py-2 text-sm text-ink-primary outline-none focus:border-saffron-400/50"
                  />
                </Field>
                <Field label={`Progress (${form.progressPercent}%)`}>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={form.progressPercent}
                    onChange={(e) => setForm((f) => ({ ...f, progressPercent: Number(e.target.value) }))}
                    className="w-full accent-saffron-500"
                  />
                </Field>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Field label="Start Date">
                  <input
                    type="date"
                    value={form.startDate ?? ""}
                    onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value || null }))}
                    className="w-full rounded-sm border border-line-strong bg-surface-raised px-3 py-2 text-sm text-ink-primary outline-none focus:border-saffron-400/50"
                  />
                </Field>
                <Field label="Est. Completion">
                  <input
                    type="date"
                    value={form.estimatedCompletionDate ?? ""}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, estimatedCompletionDate: e.target.value || null }))
                    }
                    className="w-full rounded-sm border border-line-strong bg-surface-raised px-3 py-2 text-sm text-ink-primary outline-none focus:border-saffron-400/50"
                  />
                </Field>
              </div>

              <Field label="Description">
                <textarea
                  rows={3}
                  value={form.description ?? ""}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  className="w-full resize-none rounded-sm border border-line-strong bg-surface-raised px-3 py-2 text-sm text-ink-primary outline-none focus:border-saffron-400/50"
                />
              </Field>

              <p className="text-2xs leading-relaxed text-ink-tertiary">
                Saving requires an authenticated ADMIN session. Without one, the API will correctly reject
                this with a 401/403 — the Mission Planner is fully wired to the live backend either way.
              </p>
            </div>

            <div className="flex items-center gap-2 border-t border-line px-5 py-4">
              {project && (
                <Button
                  variant="danger"
                  size="sm"
                  isLoading={isDeleting}
                  onClick={handleDelete}
                  leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                >
                  Delete
                </Button>
              )}
              <Button
                variant="primary"
                size="sm"
                fullWidth
                isLoading={isSaving}
                onClick={handleSave}
                leftIcon={<Save className="h-3.5 w-3.5" />}
              >
                {project ? "Save Changes" : "Create Mission"}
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
