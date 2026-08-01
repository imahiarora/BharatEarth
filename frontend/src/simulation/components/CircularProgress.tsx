import { useId } from "react";
import { cn } from "@/lib/utils";

interface CircularProgressProps {
  /** 0–1 */
  value: number;
  size?: number;
  strokeWidth?: number;
  tone?: "green" | "red" | "azure";
  className?: string;
  /** Set when `value` updates once (e.g. a static reading), not every animation frame — adds a
   * CSS transition so the ring eases to it. Omit when the caller already feeds pre-eased,
   * per-frame values (e.g. during a running Demo Mode tween), where a second transition would just
   * chase a constantly-moving target instead of helping. */
  animateChanges?: boolean;
}

const TONE_COLOR: Record<NonNullable<CircularProgressProps["tone"]>, string> = {
  green: "#34D399",
  red: "#FF5C5C",
  azure: "#3DD6F5",
};

/** A compact radial progress ring — used inside KPI cards as a quick "how much did this move"
 * readout alongside the animated number. Pure SVG (stroke-dasharray), no chart library. */
export function CircularProgress({
  value,
  size = 44,
  strokeWidth = 4,
  tone = "azure",
  className,
  animateChanges = false,
}: CircularProgressProps) {
  const uid = useId();
  const gradientId = `${uid}-ring-gradient`;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(1, Math.max(0, value));
  const offset = circumference * (1 - clamped);
  const color = TONE_COLOR[tone];

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className={cn("shrink-0 -rotate-90", className)}
      role="img"
      aria-label={`${Math.round(clamped * 100)}%`}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.5} />
          <stop offset="100%" stopColor={color} stopOpacity={1} />
        </linearGradient>
      </defs>
      <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={strokeWidth} />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke={`url(#${gradientId})`}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        style={{
          filter: `drop-shadow(0 0 3px ${color}80)`,
          ...(animateChanges ? { transition: "stroke-dashoffset 0.4s cubic-bezier(0.16,1,0.3,1)" } : undefined),
        }}
      />
    </svg>
  );
}
