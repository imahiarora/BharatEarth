import { motion } from "framer-motion";
import { Play, Trash2 } from "lucide-react";
import { staggerItem } from "@/components/motion/variants";
import { Spinner } from "@/components/ui";
import type { Scenario } from "@/simulation/types";

interface ScenarioCardProps {
  scenario: Scenario;
  regionName?: string;
  isSelected: boolean;
  isRunning: boolean;
  onSelect: () => void;
  onRun: () => void;
  onDelete: () => void;
}

export function ScenarioCard({
  scenario,
  regionName,
  isSelected,
  isRunning,
  onSelect,
  onRun,
  onDelete,
}: ScenarioCardProps) {
  return (
    <motion.div
      variants={staggerItem}
      onClick={onSelect}
      className={`surface-panel card-float cursor-pointer p-4 transition-colors duration-300 ${
        isSelected ? "border-saffron-400/50" : "hover:border-line-strong"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate font-display text-sm text-ink-primary">{scenario.name}</p>
          <p className="mt-1 text-xs text-ink-secondary">
            {regionName ?? "Unknown region"} · {scenario.durationMonths} months ·{" "}
            {scenario.interventions.length} intervention{scenario.interventions.length === 1 ? "" : "s"}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            aria-label="Run scenario"
            onClick={(e) => {
              e.stopPropagation();
              onRun();
            }}
            disabled={isRunning}
            className="flex h-8 w-8 items-center justify-center rounded-sm text-saffron-400 transition-colors hover:bg-saffron-500/10 disabled:opacity-50"
          >
            {isRunning ? <Spinner size={14} /> : <Play className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            aria-label="Delete scenario"
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="flex h-8 w-8 items-center justify-center rounded-sm text-ink-tertiary transition-colors hover:bg-signal-red/10 hover:text-signal-red"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
