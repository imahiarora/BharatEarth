import { useEffect } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, XCircle, AlertTriangle, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToastStore } from "@/store/useToastStore";
import type { ToastMessage, ToastVariant } from "@/types";

const VARIANT_CONFIG: Record<
  ToastVariant,
  { icon: typeof CheckCircle2; iconClass: string; barClass: string }
> = {
  success: { icon: CheckCircle2, iconClass: "text-signal-green", barClass: "bg-signal-green" },
  error: { icon: XCircle, iconClass: "text-signal-red", barClass: "bg-signal-red" },
  warning: { icon: AlertTriangle, iconClass: "text-signal-amber", barClass: "bg-signal-amber" },
  info: { icon: Info, iconClass: "text-azure-400", barClass: "bg-azure-400" },
};

export function Toast({ toast }: { toast: ToastMessage }) {
  const dismiss = useToastStore((state) => state.dismiss);
  const { icon: Icon, iconClass, barClass } = VARIANT_CONFIG[toast.variant];

  useEffect(() => {
    if (!toast.durationMs) return;
    const id = window.setTimeout(() => dismiss(toast.id), toast.durationMs);
    return () => window.clearTimeout(id);
  }, [toast.id, toast.durationMs, dismiss]);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 24, scale: 0.96 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 24, scale: 0.96, transition: { duration: 0.15 } }}
      transition={{ type: "spring", stiffness: 420, damping: 34 }}
      className="surface-panel relative flex w-80 items-start gap-3 overflow-hidden py-3 pl-3.5 pr-3"
    >
      <span className={cn("absolute left-0 top-0 h-full w-[3px]", barClass)} />
      <Icon className={cn("mt-0.5 h-4 w-4 shrink-0", iconClass)} strokeWidth={1.75} />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-ink-primary">{toast.title}</p>
        {toast.description && (
          <p className="mt-0.5 text-xs leading-relaxed text-ink-secondary">{toast.description}</p>
        )}
      </div>
      <button
        type="button"
        aria-label="Dismiss notification"
        onClick={() => dismiss(toast.id)}
        className="ml-1 shrink-0 rounded-xs p-0.5 text-ink-tertiary transition-colors hover:text-ink-primary"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </motion.div>
  );
}
