import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon: LucideIcon;
  eyebrow?: string;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({ icon: Icon, eyebrow, title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        "bg-mission-grid relative flex min-h-[420px] w-full flex-col items-center justify-center overflow-hidden rounded-lg border border-line px-6 py-20 text-center",
        className
      )}
    >
      <div className="pointer-events-none absolute inset-0 bg-radial-fade" />
      <div className="relative flex h-12 w-12 items-center justify-center rounded-md border border-azure-400/20 bg-surface-raised shadow-[0_0_24px_-10px_rgba(61,214,245,0.35)]">
        <Icon className="h-5 w-5 text-azure-300/70" strokeWidth={1.5} />
      </div>
      {eyebrow && <p className="text-readout relative mt-5">{eyebrow}</p>}
      <h3 className="relative mt-2 font-display text-lg text-ink-primary">{title}</h3>
      <p className="relative mt-2 max-w-md text-sm leading-relaxed text-ink-secondary">{description}</p>
      {action && <div className="relative mt-6">{action}</div>}
    </div>
  );
}
