import { apiClient, endpoints, useApi } from "@/api";
import type { ApiEnvelope } from "@/types";
import type { City } from "@/twin/types";
import { mockCities } from "@/twin/mockData";

export function useCities() {
  return useApi<City[]>(
    async () => {
      const response = await apiClient.get<ApiEnvelope<City[]>>(endpoints.twin.cities);
      return response.data;
    },
    [],
    { fallbackData: mockCities }
  );
}
