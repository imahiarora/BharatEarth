import { apiClient, endpoints, useApi } from "@/api";
import type { ApiEnvelope } from "@/types";
import type { GisLayer } from "@/twin/types";
import { mockGisLayers } from "@/twin/mockData";

export function useGisLayers() {
  return useApi<GisLayer[]>(
    async () => {
      const response = await apiClient.get<ApiEnvelope<GisLayer[]>>(endpoints.twin.layers);
      return response.data;
    },
    [],
    { fallbackData: mockGisLayers }
  );
}
