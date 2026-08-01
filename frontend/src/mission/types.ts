export type ProjectType = "METRO" | "AIRPORT" | "DAM" | "SOLAR_FARM" | "SMART_CITY" | "HOSPITAL" | "HIGHWAY";

export type ProjectStatus = "PLANNED" | "IN_PROGRESS" | "ON_HOLD" | "COMPLETED" | "CANCELLED";

export interface Project {
  id: string;
  name: string;
  type: ProjectType;
  status: ProjectStatus;
  regionId: string;
  districtId: string | null;
  description: string | null;
  latitude: number | null;
  longitude: number | null;
  budgetInrCrore: number | null;
  progressPercent: number;
  startDate: string | null;
  estimatedCompletionDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectInput {
  name: string;
  type: ProjectType;
  status: ProjectStatus;
  regionId: string;
  districtId?: string | null;
  description?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  budgetInrCrore?: number | null;
  progressPercent: number;
  startDate?: string | null;
  estimatedCompletionDate?: string | null;
}

export const PROJECT_TYPES: ProjectType[] = [
  "METRO",
  "AIRPORT",
  "DAM",
  "SOLAR_FARM",
  "SMART_CITY",
  "HOSPITAL",
  "HIGHWAY",
];

export const PROJECT_STATUSES: ProjectStatus[] = [
  "PLANNED",
  "IN_PROGRESS",
  "ON_HOLD",
  "COMPLETED",
  "CANCELLED",
];
