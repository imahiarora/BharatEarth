import { mulberry32, seedFromString } from "@/twin/utils/random";
import type { ReactionLevels } from "@/twin/utils/simulationReaction";
import type { City } from "@/twin/types";

export type HoloMetricKey =
  | "population"
  | "traffic"
  | "aqi"
  | "floodRisk"
  | "carbon"
  | "budget"
  | "energy"
  | "water";

export type HoloSeverity = "good" | "watch" | "critical" | "neutral";

export interface HoloMetric {
  key: HoloMetricKey;
  label: string;
  unit: string;
  value: number;
  trend: number[];
  deltaPercent: number;
  severity: HoloSeverity;
}

const TREND_POINTS = 14;

/** Relative magnitude every synthetic metric is scaled by — bigger cities read bigger numbers. */
const TIER_SCALE: Record<City["tier"], number> = {
  METRO: 1,
  TIER_1: 0.68,
  TIER_2: 0.42,
  TIER_3: 0.24,
};

/**
 * A short seeded "recent history" ending exactly at `end` — each step drifts randomly but is
 * pulled gently back toward `end`, so the series reads as organic noise rather than a straight
 * ramp while still landing precisely on the live value the tile displays.
 */
function buildTrend(rand: () => number, end: number, driftAmplitude: number): number[] {
  const points: number[] = [];
  let value = end * (0.82 + rand() * 0.16);
  for (let i = 0; i < TREND_POINTS - 1; i++) {
    points.push(Math.max(0, value));
    value += (rand() - 0.45) * Math.max(end, 1) * driftAmplitude;
    value = value * 0.88 + end * 0.12;
  }
  points.push(end);
  return points;
}

function deltaPercent(trend: number[]): number {
  const first = trend[0] || 0.0001;
  const last = trend[trend.length - 1];
  return ((last - first) / Math.max(first, 0.0001)) * 100;
}

function severityFromFraction(fraction: number, watchAt: number, criticalAt: number): HoloSeverity {
  if (fraction >= criticalAt) return "critical";
  if (fraction >= watchAt) return "watch";
  return "good";
}

/**
 * Derives the eight headline metrics for a city's holographic HUD panel. Population is the one
 * real figure (from `City.population`); the rest are deterministic per-city synthetic telemetry
 * (seeded on city id, so stable across renders) lightly modulated by the *live* simulation
 * reaction levels — the same `ReactionLevels` that already drive the 3D scene's fog, traffic
 * density, and building lights — so the panel feels wired into the twin rather than decorative.
 */
export function getCityHoloMetrics(city: City, reaction: ReactionLevels): HoloMetric[] {
  const scale = TIER_SCALE[city.tier];
  const seed = seedFromString(city.id);

  const population = city.population ?? Math.round(120_000 * scale);
  const populationTrend = buildTrend(mulberry32(seed + 1), population, 0.035);

  const aqiFraction = 0.65 + reaction.pollution * 0.9;
  const aqiValue = Math.round((70 + scale * 90) * aqiFraction);
  const aqiTrend = buildTrend(mulberry32(seed + 2), aqiValue, 0.18);

  const floodFraction = reaction.flood;
  const floodValue = Math.round(Math.min(97, 6 + scale * 9 + floodFraction * 72));
  const floodTrend = buildTrend(mulberry32(seed + 3), floodValue, 0.26);

  const trafficFraction = 0.55 + reaction.traffic * 1.05;
  const trafficValue = Math.round(Math.min(98, (32 + scale * 30) * trafficFraction));
  const trafficTrend = buildTrend(mulberry32(seed + 4), trafficValue, 0.16);

  const carbonFraction = 0.7 + (reaction.pollution * 0.55 + reaction.heat * 0.45) * 0.7;
  const carbonValue = Math.round((180 + scale * 900) * carbonFraction);
  const carbonTrend = buildTrend(mulberry32(seed + 5), carbonValue, 0.15);

  const budgetValue = Math.round((120 + scale * 640) * (0.85 + mulberry32(seed + 6)() * 0.3));
  const budgetTrend = buildTrend(mulberry32(seed + 7), budgetValue, 0.07);

  const energyFraction = 0.55 + reaction.energy * 1.05;
  const energyValue = Math.round((45 + scale * 310) * energyFraction);
  const energyTrend = buildTrend(mulberry32(seed + 8), energyValue, 0.2);

  const waterValue = Math.round((18 + scale * 140) * (0.8 + mulberry32(seed + 9)() * 0.3));
  const waterTrend = buildTrend(mulberry32(seed + 10), waterValue, 0.09);

  return [
    {
      key: "population",
      label: "Population",
      unit: "residents",
      value: population,
      trend: populationTrend,
      deltaPercent: deltaPercent(populationTrend),
      severity: "neutral",
    },
    {
      key: "traffic",
      label: "Traffic",
      unit: "% congestion",
      value: trafficValue,
      trend: trafficTrend,
      deltaPercent: deltaPercent(trafficTrend),
      severity: severityFromFraction(trafficFraction, 0.85, 1.15),
    },
    {
      key: "aqi",
      label: "Air Quality",
      unit: "AQI",
      value: aqiValue,
      trend: aqiTrend,
      deltaPercent: deltaPercent(aqiTrend),
      severity: severityFromFraction(aqiFraction, 0.85, 1.2),
    },
    {
      key: "floodRisk",
      label: "Flood Risk",
      unit: "% risk index",
      value: floodValue,
      trend: floodTrend,
      deltaPercent: deltaPercent(floodTrend),
      severity: severityFromFraction(floodFraction, 0.25, 0.55),
    },
    {
      key: "carbon",
      label: "Carbon Emissions",
      unit: "kt CO₂e / yr",
      value: carbonValue,
      trend: carbonTrend,
      deltaPercent: deltaPercent(carbonTrend),
      severity: severityFromFraction(carbonFraction, 0.85, 1.2),
    },
    {
      key: "budget",
      label: "Budget",
      unit: "₹ Cr allocated",
      value: budgetValue,
      trend: budgetTrend,
      deltaPercent: deltaPercent(budgetTrend),
      severity: "neutral",
    },
    {
      key: "energy",
      label: "Energy",
      unit: "MW online",
      value: energyValue,
      trend: energyTrend,
      deltaPercent: deltaPercent(energyTrend),
      severity: reaction.energy > 0.55 ? "good" : "neutral",
    },
    {
      key: "water",
      label: "Water Usage",
      unit: "MLD",
      value: waterValue,
      trend: waterTrend,
      deltaPercent: deltaPercent(waterTrend),
      severity: "neutral",
    },
  ];
}
