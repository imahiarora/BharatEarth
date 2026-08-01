import type { LucideIcon } from "lucide-react";
import { PLATFORM_ROOT } from "@/lib/constants";
import { LayoutGrid, Layers3, Target, Boxes, BarChart3, BellRing, FileStack, Settings2 } from "lucide-react";

export interface AppNavItem {
  id: string;
  label: string;
  path: string;
  icon: LucideIcon;
  description: string;
}

export const NAV_ITEMS: AppNavItem[] = [
  {
    id: "command-center",
    label: "Command Center",
    path: PLATFORM_ROOT,
    icon: LayoutGrid,
    description: "Platform overview & system status",
  },
  {
    id: "layers",
    label: "Layers",
    path: `${PLATFORM_ROOT}/layers`,
    icon: Layers3,
    description: "Geospatial data & twin layers",
  },
  {
    id: "mission-planner",
    label: "Mission Planner",
    path: `${PLATFORM_ROOT}/mission-planner`,
    icon: Target,
    description: "Infrastructure project planning & tracking",
  },
  {
    id: "simulation",
    label: "Simulation",
    path: `${PLATFORM_ROOT}/simulation`,
    icon: Boxes,
    description: "Scenario modelling & playback",
  },
  {
    id: "analytics",
    label: "Analytics",
    path: `${PLATFORM_ROOT}/analytics`,
    icon: BarChart3,
    description: "Metrics, trends & insight panels",
  },
  {
    id: "alerts",
    label: "Alerts",
    path: `${PLATFORM_ROOT}/alerts`,
    icon: BellRing,
    description: "Live anomaly & threshold alerts",
  },
  {
    id: "reports",
    label: "Reports",
    path: `${PLATFORM_ROOT}/reports`,
    icon: FileStack,
    description: "Generated intelligence reports",
  },
  {
    id: "settings",
    label: "Settings",
    path: `${PLATFORM_ROOT}/settings`,
    icon: Settings2,
    description: "Platform & workspace configuration",
  },
];
