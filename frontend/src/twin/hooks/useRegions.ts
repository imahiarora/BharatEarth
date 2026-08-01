import { apiClient, endpoints, useApi } from "@/api";
import type { ApiEnvelope } from "@/types";
import type { Region } from "@/twin/types";
import { mockRegions } from "@/twin/mockData";

export function useRegions() {
  return useApi<Region[]>(
    async () => {
      const response = await apiClient.get<ApiEnvelope<Region[]>>(endpoints.twin.regions);
      return response.data;
    },
    [],
    { fallbackData: mockRegions }
  );
}
