import type { MetricDelta, MetricType } from "@/simulation/types";

export interface ReactionLevels {
  /** Road congestion / visible car density. Driven by `TRAFFIC`. */
  traffic: number;
  /** Atmospheric haze + building desaturation. Driven by `AQI`. */
  pollution: number;
  /** Rain + rising water. Driven by `FLOOD_RISK`. */
  flood: number;
  /** Orange tint + chromatic aberration. Illustrative proxy — see note below. */
  heat: number;
  /** Tree coverage growth. Driven by `GREEN_COVER`. */
  green: number;
  /** Building illumination + solar/wind infrastructure. Driven by `ENERGY`. */
  energy: number;
}

/** The calm, "nothing has run yet" resting state every level fades toward on reset. */
export const BASELINE_REACTION: ReactionLevels = {
  traffic: 0.3,
  pollution: 0.15,
  flood: 0,
  heat: 0.1,
  green: 0.35,
  energy: 0.3,
};

function findDelta(summary: MetricDelta[], metric: MetricType): MetricDelta | undefined {
  return summary.find((d) => d.metric === metric);
}

/**
 * Maps a metric's percent change onto a 0-1 level centered on `center` (the calm baseline for
 * that category) — `sensitivity` controls how much a given percent swing moves the needle. No
 * sign-flipping needed at any call site: for "higher is worse" metrics (AQI, TRAFFIC,
 * FLOOD_RISK), a positive percentChange already means "got worse," which is exactly when the
 * visual intensity should rise — the raw percentChange sign already points the right direction.
 */
function normalize(percentChange: number, center: number, sensitivity: number): number {
  const level = center + (percentChange / 100) * sensitivity;
  return Math.min(1, Math.max(0, level));
}

/**
 * Derives the 3D scene's reaction from a completed simulation run. Deliberately driven entirely
 * by the metric deltas the backend already returns (not by which `InterventionType`s were
 * configured) so *any* scenario produces a sensible reaction, not just ones matching a hardcoded
 * intervention list.
 *
 * `heat` is the one exception worth flagging clearly: there is no HEAT/temperature metric in the
 * backend's simulation engine (see `simulation/types.ts`'s `MetricType`). It's approximated here
 * as a blend of rising `CARBON` and falling `GREEN_COVER` — an illustrative proxy, not a modeled
 * quantity, in the same spirit as this codebase's other explicitly-stylized visuals (the animated
 * terrain ripple, the illustrative river curves).
 */
export function deriveReactionLevels(summary: MetricDelta[]): ReactionLevels {
  const traffic = findDelta(summary, "TRAFFIC");
  const aqi = findDelta(summary, "AQI");
  const floodRisk = findDelta(summary, "FLOOD_RISK");
  const greenCover = findDelta(summary, "GREEN_COVER");
  const energy = findDelta(summary, "ENERGY");
  const carbon = findDelta(summary, "CARBON");

  const greenPercent = greenCover?.percentChange ?? 0;
  const carbonPercent = carbon?.percentChange ?? 0;

  return {
    traffic: normalize(traffic?.percentChange ?? 0, BASELINE_REACTION.traffic, 0.7),
    pollution: normalize(aqi?.percentChange ?? 0, BASELINE_REACTION.pollution, 0.6),
    flood: normalize(floodRisk?.percentChange ?? 0, 0, 0.9),
    heat: normalize(carbonPercent * 0.6 - greenPercent * 0.4, BASELINE_REACTION.heat, 0.6),
    green: normalize(greenPercent, BASELINE_REACTION.green, 0.7),
    energy: normalize(energy?.percentChange ?? 0, BASELINE_REACTION.energy, 0.7),
  };
}
