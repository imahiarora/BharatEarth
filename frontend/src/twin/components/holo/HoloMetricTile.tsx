import { motion } from "framer-motion";
import { TrendingDown, TrendingUp, type LucideIcon } from "lucide-react";
import { useAnimatedNumber } from "@/hooks";
import { Sparkline } from "@/twin/components/holo/Sparkline";
import { EASE_OUT_EXPO } from "@/components/motion/variants";
import type { HoloMetric, HoloSeverity } from "@/twin/utils/cityMetrics";

interface HoloMetricTileProps {
  metric: HoloMetric;
  icon: LucideIcon;
  revealKey: string;
  index: number;
}

const SEVERITY_COLOR: Record<HoloSeverity, string> = {
  good: "#34D399",
  watch: "#FFC24B",
  critical: "#FF5C5C",
  neutral: "#3DD6F5",
};

function formatValue(value: number): string {
  const decimals = value < 10 ? 1 : 0;
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: decimals }).format(value);
}

export function HoloMetricTile({ metric, icon: Icon, revealKey, index }: HoloMetricTileProps) {
  const animatedValue = useAnimatedNumber(metric.value);
  const color = SEVERITY_COLOR[metric.severity];
  const trendingUp = metric.deltaPercent >= 0;
  const TrendIcon = trendingUp ? TrendingUp : TrendingDown;

  return (
    <motion.div
      key={revealKey}
      initial={{ opacity: 0, y: 14, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.45, ease: EASE_OUT_EXPO, delay: index * 0.045 }}
      className="holo-tile flex flex-col gap-1.5 p-2.5"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-2xs uppercase tracking-widest2 text-ink-tertiary">
          <Icon className="h-3 w-3 shrink-0" strokeWidth={1.75} style={{ color }} />
          {metric.label}
        </span>
        <span
          className="flex shrink-0 items-center gap-0.5 text-2xs"
          style={{ color: trendingUp ? "#8FE9FC" : "#8A97A8" }}
        >
          <TrendIcon className="h-2.5 w-2.5" strokeWidth={2} />
          {Math.abs(metric.deltaPercent).toFixed(1)}%
        </span>
      </div>

      <div className="flex items-baseline gap-1.5">
        <span className="font-mono text-lg text-ink-primary" style={{ textShadow: `0 0 16px ${color}55` }}>
          {formatValue(animatedValue)}
        </span>
        <span className="truncate text-2xs text-ink-tertiary">{metric.unit}</span>
      </div>

      <Sparkline data={metric.trend} color={color} revealKey={revealKey} />
    </motion.div>
  );
}
