import { apiClient, endpoints, useApi } from "@/api";
import type { ApiEnvelope } from "@/types";
import type { Project } from "@/mission/types";
import { listProjects } from "@/mission/mockData";

export function useProjects() {
  return useApi<Project[]>(
    async () => {
      const response = await apiClient.get<ApiEnvelope<Project[]>>(endpoints.twin.projects);
      return response.data;
    },
    [],
    { fallbackData: listProjects }
  );
}
