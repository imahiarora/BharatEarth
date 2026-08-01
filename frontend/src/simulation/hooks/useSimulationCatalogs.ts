import { apiClient, endpoints, useApi } from "@/api";
import type { ApiEnvelope } from "@/types";
import type { InterventionCatalogEntry, MetricCatalogEntry } from "@/simulation/types";
import { mockInterventionCatalog, mockMetricCatalog } from "@/simulation/mockData";

export function useMetricCatalog() {
  return useApi<MetricCatalogEntry[]>(
    async () => {
      const response = await apiClient.get<ApiEnvelope<MetricCatalogEntry[]>>(
        endpoints.twin.simulations.metrics
      );
      return response.data;
    },
    [],
    { fallbackData: mockMetricCatalog }
  );
}

export function useInterventionCatalog() {
  return useApi<InterventionCatalogEntry[]>(
    async () => {
      const response = await apiClient.get<ApiEnvelope<InterventionCatalogEntry[]>>(
        endpoints.twin.simulations.interventions
      );
      return response.data;
    },
    [],
    { fallbackData: mockInterventionCatalog }
  );
}
