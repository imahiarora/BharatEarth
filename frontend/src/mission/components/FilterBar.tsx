import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui";
import { PROJECT_STATUSES, PROJECT_TYPES, type ProjectStatus, type ProjectType } from "@/mission/types";
import { PROJECT_TYPE_META, PROJECT_STATUS_META } from "@/mission/components/projectMeta";

interface FilterBarProps {
  activeType: ProjectType | null;
  activeStatus: ProjectStatus | null;
  onTypeChange: (type: ProjectType | null) => void;
  onStatusChange: (status: ProjectStatus | null) => void;
  onCreate: () => void;
}

export function FilterBar({
  activeType,
  activeStatus,
  onTypeChange,
  onStatusChange,
  onCreate,
}: FilterBarProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-1.5">
        <Chip active={activeType === null} onClick={() => onTypeChange(null)} label="All Types" />
        {PROJECT_TYPES.map((type) => (
          <Chip
            key={type}
            active={activeType === type}
            onClick={() => onTypeChange(activeType === type ? null : type)}
            label={PROJECT_TYPE_META[type].label}
          />
        ))}
        <span className="mx-1 hidden h-4 w-px bg-line sm:block" />
        <Chip active={activeStatus === null} onClick={() => onStatusChange(null)} label="All Statuses" />
        {PROJECT_STATUSES.map((status) => (
          <Chip
            key={status}
            active={activeStatus === status}
            onClick={() => onStatusChange(activeStatus === status ? null : status)}
            label={PROJECT_STATUS_META[status].label}
          />
        ))}
      </div>

      <Button size="sm" leftIcon={<Plus className="h-3.5 w-3.5" />} onClick={onCreate}>
        New Mission
      </Button>
    </div>
  );
}

function Chip({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-full border px-3 py-1.5 font-mono text-2xs uppercase tracking-widest2 transition-colors",
        active
          ? "border-saffron-500/40 bg-saffron-500/10 text-saffron-400"
          : "border-line-strong text-ink-tertiary hover:text-ink-secondary"
      )}
    >
      {label}
    </button>
  );
}
