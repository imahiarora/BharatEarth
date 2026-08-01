import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PageContainerProps {
  eyebrow: string;
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}

/**
 * The floating glass card every page's content lives in — the direct replacement for the old
 * boxed, implicitly-backgrounded `<main>` content area. `pointer-events-auto` is set here (not
 * higher up in `AppShell`) so empty space around the card still lets clicks/drags reach the 3D
 * city behind it.
 */
export function PageContainer({
  eyebrow,
  title,
  description,
  actions,
  children,
  className,
}: PageContainerProps) {
  return (
    <div
      className={cn(
        "surface-panel pointer-events-auto mx-auto flex w-full max-h-[calc(100dvh-11rem)] flex-col gap-6 overflow-y-auto rounded-2xl p-6",
        className
      )}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-readout text-azure-400/80">{eyebrow}</p>
          <h1 className="text-gradient-premium mt-1.5 font-display text-2xl tracking-tight">{title}</h1>
          {description && <p className="mt-1.5 max-w-2xl text-sm text-ink-secondary">{description}</p>}
        </div>
        {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
      </div>
      {children}
    </div>
  );
}
