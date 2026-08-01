/**
 * Simulated fallback data for the simulation engine. Used only when the live
 * platform services are unreachable, so scenario modelling keeps working
 * against representative data instead of an error screen.
 */
import { generateId } from "@/lib/utils";
import type {
  InterventionCatalogEntry,
  MetricCatalogEntry,
  MetricSnapshot,
  MetricType,
  Scenario,
  ScenarioInput,
  SimulationHistorySummary,
  SimulationResult,
} from "@/simulation/types";

export const mockMetricCatalog: MetricCatalogEntry[] = [
  { id: "AQI", displayName: "Air Quality Index", unit: "AQI", higherIsBetter: false },
  { id: "FLOOD_RISK", displayName: "Flood Risk", unit: "index (0-100)", higherIsBetter: false },
  { id: "CARBON", displayName: "Carbon Emissions", unit: "kt CO2e", higherIsBetter: false },
  { id: "TRAFFIC", displayName: "Traffic Congestion", unit: "index (0-100)", higherIsBetter: false },
  { id: "ENERGY", displayName: "Energy Demand", unit: "MW", higherIsBetter: false },
  { id: "WATER", displayName: "Water Stress", unit: "index (0-100)", higherIsBetter: false },
  { id: "BUDGET", displayName: "Budget Utilised", unit: "INR Cr", higherIsBetter: false },
  { id: "GREEN_COVER", displayName: "Green Cover", unit: "%", higherIsBetter: true },
  { id: "POPULATION", displayName: "Population Served", unit: "people", higherIsBetter: true },
  { id: "CITIZEN_HAPPINESS", displayName: "Citizen Happiness", unit: "index (0-100)", higherIsBetter: true },
  { id: "INFRASTRUCTURE", displayName: "Infrastructure Score", unit: "index (0-100)", higherIsBetter: true },
];

export const mockInterventionCatalog: InterventionCatalogEntry[] = [
  {
    id: "METRO_EXPANSION",
    displayName: "Metro Expansion",
    description: "Add or extend metro rail capacity.",
    costPerUnitIntensityInrCrore: 25000,
  },
  {
    id: "SOLAR_CAPACITY",
    displayName: "Solar Capacity",
    description: "Deploy grid-scale solar generation.",
    costPerUnitIntensityInrCrore: 4500,
  },
  {
    id: "AFFORESTATION",
    displayName: "Afforestation",
    description: "Expand green cover through planned afforestation.",
    costPerUnitIntensityInrCrore: 800,
  },
  {
    id: "TRAFFIC_MANAGEMENT",
    displayName: "Traffic Management",
    description: "Smart signalling and congestion management.",
    costPerUnitIntensityInrCrore: 1200,
  },
  {
    id: "WATER_INFRASTRUCTURE",
    displayName: "Water Infrastructure",
    description: "Expand water treatment and distribution capacity.",
    costPerUnitIntensityInrCrore: 3000,
  },
  {
    id: "FLOOD_DEFENSE",
    displayName: "Flood Defense",
    description: "Levees, drainage and flood barrier upgrades.",
    costPerUnitIntensityInrCrore: 2200,
  },
  {
    id: "HOSPITAL_EXPANSION",
    displayName: "Hospital Expansion",
    description: "Add hospital beds and healthcare capacity.",
    costPerUnitIntensityInrCrore: 1800,
  },
  {
    id: "HIGHWAY_EXPANSION",
    displayName: "Highway Expansion",
    description: "Widen and extend highway corridors.",
    costPerUnitIntensityInrCrore: 5000,
  },
  {
    id: "SMART_CITY_INITIATIVE",
    displayName: "Smart City Initiative",
    description: "Integrated sensors, connectivity and civic services.",
    costPerUnitIntensityInrCrore: 3500,
  },
];

const scenarioStore: Scenario[] = [
  {
    id: "sim-scenario-1",
    name: "Delhi Air Quality & Metro Push",
    regionId: "sim-region-dl",
    description: "Simulated scenario shown while platform services are unavailable.",
    durationMonths: 24,
    budgetCapInrCrore: 150000,
    interventions: [
      { type: "METRO_EXPANSION", intensity: 0.6, startMonth: 0, durationMonths: 24, label: null },
      { type: "AFFORESTATION", intensity: 0.4, startMonth: 0, durationMonths: 24, label: null },
    ],
    createdAt: "2026-01-01T00:00:00Z",
    updatedAt: "2026-01-01T00:00:00Z",
  },
  {
    id: "sim-scenario-2",
    name: "Bengaluru Renewable & Water Resilience",
    regionId: "sim-region-ka",
    description: "Simulated scenario shown while platform services are unavailable.",
    durationMonths: 36,
    budgetCapInrCrore: 90000,
    interventions: [
      { type: "SOLAR_CAPACITY", intensity: 0.7, startMonth: 0, durationMonths: 36, label: null },
      { type: "WATER_INFRASTRUCTURE", intensity: 0.5, startMonth: 6, durationMonths: 30, label: null },
    ],
    createdAt: "2026-01-01T00:00:00Z",
    updatedAt: "2026-01-01T00:00:00Z",
  },
];

export const mockSimulationHistory: SimulationHistorySummary[] = [];

/**
 * In-memory stand-in for the scenarios backend. Read hooks fall back to `listScenarios()` and
 * mutations fall back to these when the live (ADMIN-gated) endpoint is unreachable or
 * unauthenticated, so scenario CRUD keeps working end-to-end against simulated data.
 */
export function listScenarios(): Scenario[] {
  return [...scenarioStore];
}

export function addScenario(input: ScenarioInput): Scenario {
  const now = new Date().toISOString();
  const scenario: Scenario = {
    id: generateId("sim-scenario"),
    name: input.name,
    regionId: input.regionId,
    description: input.description ?? null,
    durationMonths: input.durationMonths,
    budgetCapInrCrore: input.budgetCapInrCrore ?? null,
    interventions: input.interventions,
    createdAt: now,
    updatedAt: now,
  };
  scenarioStore.unshift(scenario);
  return scenario;
}

export function putScenario(id: string, input: ScenarioInput): Scenario {
  const existingIndex = scenarioStore.findIndex((s) => s.id === id);
  const now = new Date().toISOString();
  const updated: Scenario = {
    id,
    name: input.name,
    regionId: input.regionId,
    description: input.description ?? null,
    durationMonths: input.durationMonths,
    budgetCapInrCrore: input.budgetCapInrCrore ?? null,
    interventions: input.interventions,
    createdAt: existingIndex >= 0 ? scenarioStore[existingIndex].createdAt : now,
    updatedAt: now,
  };
  if (existingIndex >= 0) {
    scenarioStore[existingIndex] = updated;
  } else {
    scenarioStore.unshift(updated);
  }
  return updated;
}

export function removeScenario(id: string): void {
  const index = scenarioStore.findIndex((s) => s.id === id);
  if (index >= 0) scenarioStore.splice(index, 1);
}

export function findScenario(id: string): Scenario | undefined {
  return scenarioStore.find((s) => s.id === id);
}

const METRIC_BASELINES: Record<MetricType, number> = {
  AQI: 180,
  FLOOD_RISK: 45,
  CARBON: 12000,
  TRAFFIC: 70,
  ENERGY: 4200,
  WATER: 55,
  BUDGET: 0,
  GREEN_COVER: 18,
  POPULATION: 16000000,
  CITIZEN_HAPPINESS: 58,
  INFRASTRUCTURE: 52,
};

/** Deterministic per-month drift so the same scenario always simulates the same way. */
const METRIC_MONTHLY_DRIFT: Record<MetricType, number> = {
  AQI: -1.2,
  FLOOD_RISK: -0.3,
  CARBON: -60,
  TRAFFIC: -0.4,
  ENERGY: 15,
  WATER: -0.5,
  BUDGET: 450,
  GREEN_COVER: 0.15,
  POPULATION: 9000,
  CITIZEN_HAPPINESS: 0.6,
  INFRASTRUCTURE: 0.7,
};

const METRIC_TYPES = Object.keys(METRIC_BASELINES) as MetricType[];

/** Builds a deterministic, formula-driven simulated result for a scenario when the live engine is unreachable. */
export function buildSimulatedResult(scenario: Scenario): SimulationResult {
  const intensity =
    scenario.interventions.reduce((sum, entry) => sum + entry.intensity, 0) /
    Math.max(scenario.interventions.length, 1);
  const multiplier = 1 + intensity;

  const timeline: MetricSnapshot[] = Array.from({ length: scenario.durationMonths + 1 }, (_, month) => {
    const values = METRIC_TYPES.reduce<Record<MetricType, number>>((acc, metric) => {
      acc[metric] = Math.max(
        0,
        METRIC_BASELINES[metric] + METRIC_MONTHLY_DRIFT[metric] * month * multiplier
      );
      return acc;
    }, {} as Record<MetricType, number>);
    return { month, values };
  });

  const first = timeline[0].values;
  const last = timeline[timeline.length - 1].values;

  const summary = METRIC_TYPES.map((metric) => {
    const baseline = first[metric];
    const finalValue = last[metric];
    const absoluteChange = finalValue - baseline;
    const percentChange = baseline !== 0 ? (absoluteChange / baseline) * 100 : 0;
    return { metric, baseline, finalValue, absoluteChange, percentChange };
  });

  return {
    scenarioId: scenario.id,
    regionId: scenario.regionId,
    generatedAt: new Date().toISOString(),
    timeline,
    summary,
  };
}
