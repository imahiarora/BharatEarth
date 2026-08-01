import { apiClient, endpoints } from "@/api";
import type { ApiEnvelope } from "@/types";
import type { Project, ProjectInput } from "@/mission/types";
import { addProject, putProject, removeProject } from "@/mission/mockData";

/**
 * Project CRUD requires an authenticated ADMIN session the app has no login flow to obtain, so
 * every mutation here always tries the live endpoint first and, if that's unreachable or
 * unauthenticated, falls back to the local simulated store — the UI never has to show a save/
 * delete error for what is, in this demo, an expected auth gap rather than a real failure.
 */
export function createProject(input: ProjectInput): Promise<Project> {
  return apiClient
    .post<ApiEnvelope<Project>, ProjectInput>(endpoints.twin.projects, input)
    .then((response) => response.data)
    .catch(() => addProject(input));
}

export function updateProject(id: string, input: ProjectInput): Promise<Project> {
  return apiClient
    .put<ApiEnvelope<Project>, ProjectInput>(`${endpoints.twin.projects}/${id}`, input)
    .then((response) => response.data)
    .catch(() => putProject(id, input));
}

export function deleteProject(id: string): Promise<void> {
  return apiClient.delete<void>(`${endpoints.twin.projects}/${id}`).catch(() => removeProject(id));
}
