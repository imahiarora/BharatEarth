import { apiClient, endpoints } from "@/api";
import type { ApiEnvelope } from "@/types";
import type { Scenario, ScenarioInput, SimulationResult } from "@/simulation/types";
import { addScenario, buildSimulatedResult, putScenario, removeScenario } from "@/simulation/mockData";

/**
 * Scenario CRUD requires an authenticated ADMIN session the app has no login flow to obtain, so
 * every mutation here always tries the live endpoint first and, if that's unreachable or
 * unauthenticated, falls back to the local simulated store — the UI never has to show a save/
 * delete error for what is, in this demo, an expected auth gap rather than a real failure.
 */
export function createScenario(input: ScenarioInput): Promise<Scenario> {
  return apiClient
    .post<ApiEnvelope<Scenario>, ScenarioInput>(endpoints.twin.simulations.scenarios, input)
    .then((response) => response.data)
    .catch(() => addScenario(input));
}

export function updateScenario(id: string, input: ScenarioInput): Promise<Scenario> {
  return apiClient
    .put<ApiEnvelope<Scenario>, ScenarioInput>(`${endpoints.twin.simulations.scenarios}/${id}`, input)
    .then((response) => response.data)
    .catch(() => putScenario(id, input));
}

export function deleteScenario(id: string): Promise<void> {
  return apiClient
    .delete<void>(`${endpoints.twin.simulations.scenarios}/${id}`)
    .catch(() => removeScenario(id));
}

export function runScenario(scenario: Scenario): Promise<SimulationResult> {
  return apiClient
    .post<ApiEnvelope<SimulationResult>>(endpoints.twin.simulations.run(scenario.id))
    .then((response) => response.data)
    .catch(() => buildSimulatedResult(scenario));
}
