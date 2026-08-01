import { motion } from "framer-motion";
import { AlertTriangle, Info, ShieldAlert, type LucideIcon } from "lucide-react";
import { Badge, type BadgeProps } from "@/components/ui";
import { cn } from "@/lib/utils";
import { EASE_OUT_EXPO } from "@/components/motion/variants";
import type { Alert, AlertSeverity } from "@/alerts/types";

const SEVERITY_META: Record<AlertSeverity, { tone: BadgeProps["tone"]; icon: LucideIcon; iconClass: string; label: string }> = {
  critical: { tone: "red", icon: ShieldAlert, iconClass: "text-signal-red", label: "Critical" },
  warning: { tone: "amber", icon: AlertTriangle, iconClass: "text-signal-amber", label: "Warning" },
  info: { tone: "azure", icon: Info, iconClass: "text-azure-300", label: "Info" },
};

interface AlertCardProps {
  alert: Alert;
  index?: number;
}

/** A single alert, shared between the Alerts page and the Reports page's run summary — one
 * generated-alerts feed, two contexts to read it from. */
export function AlertCard({ alert, index = 0 }: AlertCardProps) {
  const meta = SEVERITY_META[alert.severity];
  const Icon = meta.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.35, ease: EASE_OUT_EXPO, delay: index * 0.04 }}
      className="surface-panel flex items-start gap-3 p-4"
    >
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-line-strong bg-surface-raised">
        <Icon className={cn("h-4 w-4", meta.iconClass)} strokeWidth={1.75} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <Badge tone={meta.tone}>{meta.label}</Badge>
          {alert.metric && (
            <span className="font-mono text-2xs uppercase tracking-widest2 text-ink-tertiary">{alert.metric}</span>
          )}
        </div>
        <p className="mt-1.5 font-display text-sm text-ink-primary">{alert.title}</p>
        <p className="mt-1 text-xs leading-relaxed text-ink-secondary">{alert.message}</p>
      </div>
    </motion.div>
  );
}
