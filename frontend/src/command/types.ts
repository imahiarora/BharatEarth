import type { InterventionType } from "@/simulation/types";
import type { City, Region } from "@/twin/types";

/** The result of successfully parsing a natural-language command against known cities/regions. */
export interface ParsedCommand {
  raw: string;
  interventionType: InterventionType;
  interventionLabel: string;
  /** The specific city the command targets, if one was named — drives the camera fly-to and the
   * holographic HUD panel. `null` when only a region/state was named (e.g. "in Rajasthan"). */
  city: City | null;
  /** Always resolved — either the named region directly, or the region a named city belongs to.
   * Scenarios are always attached to a region (see `Scenario.regionId`). */
  region: Region;
  targetValue: number | null;
  targetUnit: string | null;
}

/** One row in the "AI Suggestions" list. */
export interface CommandSuggestion {
  id: string;
  text: string;
  interventionType: InterventionType;
}
