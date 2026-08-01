import { apiClient, endpoints, useApi } from "@/api";
import type { ApiEnvelope } from "@/types";
import type { SimulationHistorySummary } from "@/simulation/types";
import { mockSimulationHistory } from "@/simulation/mockData";

export function useSimulationHistory(scenarioId?: string) {
  return useApi<SimulationHistorySummary[]>(
    async () => {
      const response = await apiClient.get<ApiEnvelope<SimulationHistorySummary[]>>(
        endpoints.twin.simulations.history,
        { params: scenarioId ? { scenarioId } : undefined }
      );
      return response.data;
    },
    [scenarioId],
    { fallbackData: mockSimulationHistory }
  );
}
