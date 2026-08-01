import { motion } from "framer-motion";
import { MapPin } from "lucide-react";
import { Badge } from "@/components/ui";
import { staggerItem } from "@/components/motion/variants";
import { PROJECT_TYPE_META, PROJECT_STATUS_META } from "@/mission/components/projectMeta";
import type { Project } from "@/mission/types";

interface ProjectCardProps {
  project: Project;
  regionName?: string;
  onSelect: () => void;
}

function formatBudget(crore: number | null): string {
  if (crore === null) return "Budget TBD";
  if (crore >= 1000) return `₹${(crore / 1000).toFixed(1)}k cr`;
  return `₹${crore.toLocaleString("en-IN")} cr`;
}

export function ProjectCard({ project, regionName, onSelect }: ProjectCardProps) {
  const typeMeta = PROJECT_TYPE_META[project.type];
  const statusMeta = PROJECT_STATUS_META[project.status];
  const Icon = typeMeta.icon;

  return (
    <motion.button
      type="button"
      variants={staggerItem}
      whileHover={{ y: -3 }}
      onClick={onSelect}
      className="surface-panel card-float group flex h-full flex-col gap-4 p-5 text-left transition-colors duration-300 hover:border-saffron-400/40"
    >
      <div className="flex items-start justify-between">
        <div
          className="flex h-10 w-10 items-center justify-center rounded-sm border border-line-strong bg-surface-raised"
          style={{ color: typeMeta.color }}
        >
          <Icon className="h-4.5 w-4.5" strokeWidth={1.6} />
        </div>
        <Badge tone={statusMeta.tone} dot>
          {statusMeta.label}
        </Badge>
      </div>

      <div>
        <p className="text-readout">{typeMeta.label}</p>
        <h3 className="mt-1 font-display text-sm text-ink-primary">{project.name}</h3>
        {regionName && (
          <p className="mt-1.5 flex items-center gap-1 text-xs text-ink-secondary">
            <MapPin className="h-3 w-3" strokeWidth={1.75} />
            {regionName}
          </p>
        )}
      </div>

      <div className="mt-auto space-y-2">
        <div className="flex items-center justify-between text-2xs text-ink-tertiary">
          <span className="font-mono uppercase tracking-widest2">Progress</span>
          <span className="font-mono">{project.progressPercent}%</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-line-strong">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${project.progressPercent}%` }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="h-full rounded-full"
            style={{ backgroundColor: typeMeta.color }}
          />
        </div>
        <p className="text-right font-mono text-2xs text-ink-tertiary">
          {formatBudget(project.budgetInrCrore)}
        </p>
      </div>
    </motion.button>
  );
}
