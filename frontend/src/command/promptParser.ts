import type { InterventionType } from "@/simulation/types";
import type { City, Region } from "@/twin/types";
import type { CommandSuggestion, ParsedCommand } from "@/command/types";

/** Example prompts shown as "AI Suggestions" and cycled by the animated placeholder. */
export const EXAMPLE_PROMPTS: string[] = [
  "Reduce Delhi AQI below 80",
  "Build Solar Plant in Rajasthan",
  "Simulate Metro in Bengaluru",
  "Expand Green Cover in Gurugram",
];

interface InterventionRule {
  type: InterventionType;
  label: string;
  pattern: RegExp;
}

// Order matters: the first matching rule wins, so more specific phrasings are listed before the
// generic "smart city / air quality" catch-all.
const INTERVENTION_RULES: InterventionRule[] = [
  { type: "SOLAR_CAPACITY", label: "Solar Capacity Expansion", pattern: /\bsolar\b/i },
  { type: "METRO_EXPANSION", label: "Metro Expansion", pattern: /\bmetro\b/i },
  { type: "AFFORESTATION", label: "Afforestation Drive", pattern: /\b(green cover|afforestation|trees?|forest)\b/i },
  { type: "WATER_INFRASTRUCTURE", label: "Water Infrastructure", pattern: /\bwater\b/i },
  { type: "FLOOD_DEFENSE", label: "Flood Defense", pattern: /\bflood\b/i },
  { type: "HOSPITAL_EXPANSION", label: "Hospital Expansion", pattern: /\bhospitals?\b/i },
  { type: "HIGHWAY_EXPANSION", label: "Highway Expansion", pattern: /\bhighways?\b/i },
  { type: "TRAFFIC_MANAGEMENT", label: "Traffic Management", pattern: /\b(traffic|congestion)\b/i },
  {
    type: "SMART_CITY_INITIATIVE",
    label: "Smart City Initiative",
    pattern: /\b(aqi|air quality|pollution|smart city)\b/i,
  },
];

const DEFAULT_RULE = INTERVENTION_RULES[INTERVENTION_RULES.length - 1];

function matchIntervention(raw: string): { type: InterventionType; label: string } {
  const rule = INTERVENTION_RULES.find((r) => r.pattern.test(raw));
  return rule ?? DEFAULT_RULE;
}

function matchLocation(
  raw: string,
  cities: City[],
  regions: Region[],
): { city: City | null; region: Region } | null {
  const lower = raw.toLowerCase();

  const city = cities.find((c) => c.name.length > 2 && lower.includes(c.name.toLowerCase()));
  if (city) {
    const region = regions.find((r) => r.id === city.regionId) ?? regions[0];
    if (!region) return null;
    return { city, region };
  }

  const region = regions.find((r) => r.name.length > 2 && lower.includes(r.name.toLowerCase()));
  if (region) {
    const capital =
      cities.find((c) => c.regionId === region.id && c.isStateCapital) ??
      cities.find((c) => c.regionId === region.id) ??
      null;
    return { city: capital, region };
  }

  return null;
}

function matchTargetValue(raw: string): { value: number; unit: string | null } | null {
  const match = raw.match(/\b(?:below|under|to|by)\s+(\d+(?:\.\d+)?)\s*(%|percent)?/i);
  if (!match) return null;
  return { value: Number(match[1]), unit: match[2] ? "%" : null };
}

/**
 * Turns a free-typed AI Command Center prompt into a concrete, runnable command — resolving a
 * named city or region against the twin's live data and an intervention type against a small set
 * of keyword rules. Returns `null` when no known place is mentioned at all, since a scenario can't
 * be run (or a camera flight aimed) without a location.
 */
export function parseCommand(raw: string, cities: City[], regions: Region[]): ParsedCommand | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const location = matchLocation(trimmed, cities, regions);
  if (!location) return null;

  const intervention = matchIntervention(trimmed);
  const target = matchTargetValue(trimmed);

  return {
    raw: trimmed,
    interventionType: intervention.type,
    interventionLabel: intervention.label,
    city: location.city,
    region: location.region,
    targetValue: target?.value ?? null,
    targetUnit: target?.unit ?? null,
  };
}

/**
 * Rule-based "AI Suggestions" — no model/network call involved (this command bar parses intent
 * client-side, same "deterministic, no AI in the loop" spirit as the simulation engine itself).
 * Narrows the example prompts to ones matching the in-progress query.
 */
export function getAiSuggestions(query: string): CommandSuggestion[] {
  const trimmed = query.trim().toLowerCase();
  return EXAMPLE_PROMPTS.filter((prompt) => !trimmed || prompt.toLowerCase().includes(trimmed)).map((prompt) => ({
    id: `example-${prompt}`,
    text: prompt,
    interventionType: matchIntervention(prompt).type,
  }));
}
