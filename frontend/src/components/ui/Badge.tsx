import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const TONE_CLASSES = {
  neutral: "bg-white/5 text-ink-secondary border-line-strong",
  saffron: "bg-saffron-500/10 text-saffron-400 border-saffron-500/25",
  azure: "bg-azure-500/10 text-azure-300 border-azure-500/25",
  green: "bg-signal-green/10 text-signal-green border-signal-green/25",
  red: "bg-signal-red/10 text-signal-red border-signal-red/25",
  amber: "bg-signal-amber/10 text-signal-amber border-signal-amber/25",
} as const;

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: keyof typeof TONE_CLASSES;
  dot?: boolean;
}

export function Badge({ className, tone = "neutral", dot = false, children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-2xs uppercase tracking-widest2",
        TONE_CLASSES[tone],
        className
      )}
      {...props}
    >
      {dot && <span className={cn("h-1.5 w-1.5 rounded-full", DOT_CLASSES[tone])} />}
      {children}
    </span>
  );
}

const DOT_CLASSES: Record<keyof typeof TONE_CLASSES, string> = {
  neutral: "bg-ink-tertiary",
  saffron: "bg-saffron-400",
  azure: "bg-azure-400",
  green: "bg-signal-green animate-pulse-ring",
  red: "bg-signal-red",
  amber: "bg-signal-amber",
};
