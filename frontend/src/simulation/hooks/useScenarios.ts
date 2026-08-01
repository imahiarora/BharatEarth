import { apiClient, endpoints, useApi } from "@/api";
import type { ApiEnvelope } from "@/types";
import type { Scenario } from "@/simulation/types";
import { listScenarios } from "@/simulation/mockData";

export function useScenarios() {
  return useApi<Scenario[]>(
    async () => {
      const response = await apiClient.get<ApiEnvelope<Scenario[]>>(endpoints.twin.simulations.scenarios);
      return response.data;
    },
    [],
    { fallbackData: listScenarios }
  );
}
