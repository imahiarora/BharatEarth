export type MetricType =
  | "AQI"
  | "FLOOD_RISK"
  | "CARBON"
  | "TRAFFIC"
  | "ENERGY"
  | "WATER"
  | "BUDGET"
  | "GREEN_COVER"
  | "POPULATION"
  | "CITIZEN_HAPPINESS"
  | "INFRASTRUCTURE";

export type InterventionType =
  | "METRO_EXPANSION"
  | "SOLAR_CAPACITY"
  | "AFFORESTATION"
  | "TRAFFIC_MANAGEMENT"
  | "WATER_INFRASTRUCTURE"
  | "FLOOD_DEFENSE"
  | "HOSPITAL_EXPANSION"
  | "HIGHWAY_EXPANSION"
  | "SMART_CITY_INITIATIVE";

export interface MetricCatalogEntry {
  id: MetricType;
  displayName: string;
  unit: string;
  higherIsBetter: boolean;
}

export interface InterventionCatalogEntry {
  id: InterventionType;
  displayName: string;
  description: string;
  costPerUnitIntensityInrCrore: number;
}

export interface InterventionEntry {
  type: InterventionType;
  intensity: number;
  startMonth: number;
  durationMonths: number;
  label?: string | null;
}

export interface Scenario {
  id: string;
  name: string;
  regionId: string;
  description: string | null;
  durationMonths: number;
  budgetCapInrCrore: number | null;
  interventions: InterventionEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface ScenarioInput {
  name: string;
  regionId: string;
  description?: string | null;
  durationMonths: number;
  budgetCapInrCrore?: number | null;
  interventions: InterventionEntry[];
}

export interface MetricSnapshot {
  month: number;
  values: Record<MetricType, number>;
}

export interface MetricDelta {
  metric: MetricType;
  baseline: number;
  finalValue: number;
  absoluteChange: number;
  percentChange: number;
}

export interface SimulationResult {
  scenarioId: string;
  regionId: string;
  generatedAt: string;
  timeline: MetricSnapshot[];
  summary: MetricDelta[];
}

export interface SimulationHistorySummary {
  id: string;
  scenarioId: string;
  regionId: string;
  scenarioName: string;
  durationMonths: number;
  ranAt: string;
}

export interface SimulationHistoryDetail extends SimulationHistorySummary {
  result: SimulationResult;
}
