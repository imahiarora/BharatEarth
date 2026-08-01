import { lazy } from "react";
import { createBrowserRouter } from "react-router-dom";
import { RootLayout } from "@/app/RootLayout";
import { AppShell } from "@/layout/AppShell";
import { PLATFORM_ROOT } from "@/lib/constants";

const LandingPage = lazy(() =>
  import("@/pages/Landing/LandingPage").then((m) => ({ default: m.LandingPage }))
);
const CommandCenterPage = lazy(() =>
  import("@/pages/CommandCenter/CommandCenterPage").then((m) => ({ default: m.CommandCenterPage }))
);
const LayersPage = lazy(() => import("@/pages/Layers/LayersPage").then((m) => ({ default: m.LayersPage })));
const MissionPlannerPage = lazy(() =>
  import("@/pages/MissionPlanner/MissionPlannerPage").then((m) => ({ default: m.MissionPlannerPage }))
);
const SimulationPage = lazy(() =>
  import("@/pages/Simulation/SimulationPage").then((m) => ({ default: m.SimulationPage }))
);
const AnalyticsPage = lazy(() =>
  import("@/pages/Analytics/AnalyticsPage").then((m) => ({ default: m.AnalyticsPage }))
);
const AlertsPage = lazy(() => import("@/pages/Alerts/AlertsPage").then((m) => ({ default: m.AlertsPage })));
const ReportsPage = lazy(() =>
  import("@/pages/Reports/ReportsPage").then((m) => ({ default: m.ReportsPage }))
);
const SettingsPage = lazy(() =>
  import("@/pages/Settings/SettingsPage").then((m) => ({ default: m.SettingsPage }))
);
const NotFoundPage = lazy(() =>
  import("@/pages/NotFound/NotFoundPage").then((m) => ({ default: m.NotFoundPage }))
);

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      { path: "/", element: <LandingPage /> },
      {
        path: PLATFORM_ROOT,
        element: <AppShell />,
        children: [
          { index: true, element: <CommandCenterPage /> },
          { path: "layers", element: <LayersPage /> },
          { path: "mission-planner", element: <MissionPlannerPage /> },
          { path: "simulation", element: <SimulationPage /> },
          { path: "analytics", element: <AnalyticsPage /> },
          { path: "alerts", element: <AlertsPage /> },
          { path: "reports", element: <ReportsPage /> },
          { path: "settings", element: <SettingsPage /> },
          { path: "*", element: <NotFoundPage /> },
        ],
      },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);
