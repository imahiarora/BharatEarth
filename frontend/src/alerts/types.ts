import type { MetricType } from "@/simulation/types";

export type AlertSeverity = "critical" | "warning" | "info";

export interface Alert {
  id: string;
  severity: AlertSeverity;
  /** Which metric triggered this alert, or `null` for a run-level summary alert. */
  metric: MetricType | null;
  title: string;
  message: string;
  scenarioName: string;
  createdAt: string;
}
