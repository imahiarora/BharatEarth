import { TrainFront, Plane, Waves, Sun, Building2, Cross, Route, type LucideIcon } from "lucide-react";
import type { ProjectStatus, ProjectType } from "@/mission/types";

interface ProjectTypeMeta {
  label: string;
  icon: LucideIcon;
  color: string;
}

export const PROJECT_TYPE_META: Record<ProjectType, ProjectTypeMeta> = {
  METRO: { label: "Metro", icon: TrainFront, color: "#3dd6f5" },
  AIRPORT: { label: "Airport", icon: Plane, color: "#ff8c3b" },
  DAM: { label: "Dam", icon: Waves, color: "#22b8da" },
  SOLAR_FARM: { label: "Solar Farm", icon: Sun, color: "#ffc24b" },
  SMART_CITY: { label: "Smart City", icon: Building2, color: "#34d399" },
  HOSPITAL: { label: "Hospital", icon: Cross, color: "#ff5c5c" },
  HIGHWAY: { label: "Highway", icon: Route, color: "#8a97a8" },
};

export const PROJECT_STATUS_META: Record<
  ProjectStatus,
  { label: string; tone: "neutral" | "saffron" | "azure" | "green" | "red" | "amber" }
> = {
  PLANNED: { label: "Planned", tone: "azure" },
  IN_PROGRESS: { label: "In Progress", tone: "saffron" },
  ON_HOLD: { label: "On Hold", tone: "amber" },
  COMPLETED: { label: "Completed", tone: "green" },
  CANCELLED: { label: "Cancelled", tone: "red" },
};
