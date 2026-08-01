/**
 * Simulated fallback data for mission planner. Used only when the live
 * platform services are unreachable, so tracked projects keep rendering
 * instead of an error screen.
 */
import { generateId } from "@/lib/utils";
import type { Project, ProjectInput } from "@/mission/types";

const projectStore: Project[] = [
  {
    id: "sim-project-1",
    name: "Noida International Airport",
    type: "AIRPORT",
    status: "IN_PROGRESS",
    regionId: "sim-region-dl",
    districtId: null,
    description: "Simulated project shown while platform services are unavailable.",
    latitude: 28.1136,
    longitude: 77.5301,
    budgetInrCrore: 12000,
    progressPercent: 62,
    startDate: "2023-09-01",
    estimatedCompletionDate: "2027-04-01",
    createdAt: "2026-01-01T00:00:00Z",
    updatedAt: "2026-01-01T00:00:00Z",
  },
  {
    id: "sim-project-2",
    name: "Mumbai Coastal Metro Line",
    type: "METRO",
    status: "PLANNED",
    regionId: "sim-region-mh",
    districtId: null,
    description: "Simulated project shown while platform services are unavailable.",
    latitude: 19.076,
    longitude: 72.8777,
    budgetInrCrore: 34000,
    progressPercent: 8,
    startDate: null,
    estimatedCompletionDate: null,
    createdAt: "2026-01-01T00:00:00Z",
    updatedAt: "2026-01-01T00:00:00Z",
  },
  {
    id: "sim-project-3",
    name: "Bengaluru Solar Farm Cluster",
    type: "SOLAR_FARM",
    status: "IN_PROGRESS",
    regionId: "sim-region-ka",
    districtId: null,
    description: "Simulated project shown while platform services are unavailable.",
    latitude: 12.9716,
    longitude: 77.5946,
    budgetInrCrore: 4200,
    progressPercent: 45,
    startDate: "2024-02-01",
    estimatedCompletionDate: "2026-12-01",
    createdAt: "2026-01-01T00:00:00Z",
    updatedAt: "2026-01-01T00:00:00Z",
  },
];

/**
 * In-memory stand-in for the projects backend. Read hooks fall back to `listProjects()` and
 * mutations fall back to these when the live (ADMIN-gated) endpoint is unreachable or
 * unauthenticated, so mission CRUD keeps working end-to-end against simulated data.
 */
export function listProjects(): Project[] {
  return [...projectStore];
}

export function addProject(input: ProjectInput): Project {
  const now = new Date().toISOString();
  const project: Project = {
    id: generateId("sim-project"),
    name: input.name,
    type: input.type,
    status: input.status,
    regionId: input.regionId,
    districtId: input.districtId ?? null,
    description: input.description ?? null,
    latitude: input.latitude ?? null,
    longitude: input.longitude ?? null,
    budgetInrCrore: input.budgetInrCrore ?? null,
    progressPercent: input.progressPercent,
    startDate: input.startDate ?? null,
    estimatedCompletionDate: input.estimatedCompletionDate ?? null,
    createdAt: now,
    updatedAt: now,
  };
  projectStore.unshift(project);
  return project;
}

export function putProject(id: string, input: ProjectInput): Project {
  const existingIndex = projectStore.findIndex((p) => p.id === id);
  const now = new Date().toISOString();
  const updated: Project = {
    id,
    name: input.name,
    type: input.type,
    status: input.status,
    regionId: input.regionId,
    districtId: input.districtId ?? null,
    description: input.description ?? null,
    latitude: input.latitude ?? null,
    longitude: input.longitude ?? null,
    budgetInrCrore: input.budgetInrCrore ?? null,
    progressPercent: input.progressPercent,
    startDate: input.startDate ?? null,
    estimatedCompletionDate: input.estimatedCompletionDate ?? null,
    createdAt: existingIndex >= 0 ? projectStore[existingIndex].createdAt : now,
    updatedAt: now,
  };
  if (existingIndex >= 0) {
    projectStore[existingIndex] = updated;
  } else {
    projectStore.unshift(updated);
  }
  return updated;
}

export function removeProject(id: string): void {
  const index = projectStore.findIndex((p) => p.id === id);
  if (index >= 0) projectStore.splice(index, 1);
}
