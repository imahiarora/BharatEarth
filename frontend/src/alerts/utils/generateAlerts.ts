import { generateId } from "@/lib/utils";
import type { Alert, AlertSeverity } from "@/alerts/types";
import type { MetricDelta, MetricType, SimulationResult } from "@/simulation/types";

function findDelta(summary: MetricDelta[], metric: MetricType): MetricDelta | undefined {
  return summary.find((d) => d.metric === metric);
}

function makeAlert(
  scenarioName: string,
  severity: AlertSeverity,
  metric: MetricType | null,
  title: string,
  message: string
): Alert {
  return {
    id: generateId("alert"),
    severity,
    metric,
    title,
    message,
    scenarioName,
    createdAt: new Date().toISOString(),
  };
}

/**
 * Deterministic, threshold-driven alerts derived from a completed simulation's projected final
 * values — the same "no AI in the loop, formulas only" spirit as the rest of the engine. Always
 * includes one run-level summary alert (so the feed never reads as empty right after a run),
 * plus one alert per threshold the projected outcome crosses.
 */
export function generateAlerts(
  result: SimulationResult,
  scenarioName: string,
  budgetCapInrCrore: number | null
): Alert[] {
  const alerts: Alert[] = [];
  const aqi = findDelta(result.summary, "AQI");
  const flood = findDelta(result.summary, "FLOOD_RISK");
  const carbon = findDelta(result.summary, "CARBON");
  const traffic = findDelta(result.summary, "TRAFFIC");
  const budget = findDelta(result.summary, "BUDGET");

  if (aqi) {
    if (aqi.finalValue > 200) {
      alerts.push(
        makeAlert(
          scenarioName,
          "critical",
          "AQI",
          "Hazardous air quality projected",
          `AQI reaches ${aqi.finalValue.toFixed(0)} — well above safe thresholds.`
        )
      );
    } else if (aqi.finalValue > 150) {
      alerts.push(
        makeAlert(
          scenarioName,
          "warning",
          "AQI",
          "Elevated air quality risk",
          `AQI is projected at ${aqi.finalValue.toFixed(0)}, in the "poor" band.`
        )
      );
    }
  }

  if (flood) {
    if (flood.finalValue > 70) {
      alerts.push(
        makeAlert(
          scenarioName,
          "critical",
          "FLOOD_RISK",
          "High flood risk projected",
          `Flood risk index reaches ${flood.finalValue.toFixed(0)}/100.`
        )
      );
    } else if (flood.finalValue > 50) {
      alerts.push(
        makeAlert(
          scenarioName,
          "warning",
          "FLOOD_RISK",
          "Rising flood risk",
          `Flood risk index is projected at ${flood.finalValue.toFixed(0)}/100.`
        )
      );
    }
  }

  if (carbon && carbon.percentChange > 10) {
    alerts.push(
      makeAlert(
        scenarioName,
        "warning",
        "CARBON",
        "Carbon emissions trending up",
        `Emissions are projected to rise ${carbon.percentChange.toFixed(1)}%.`
      )
    );
  }

  if (traffic && traffic.finalValue > 75) {
    alerts.push(
      makeAlert(
        scenarioName,
        "warning",
        "TRAFFIC",
        "Severe congestion projected",
        `Traffic congestion index reaches ${traffic.finalValue.toFixed(0)}/100.`
      )
    );
  }

  if (budget && budgetCapInrCrore && budget.finalValue > budgetCapInrCrore) {
    alerts.push(
      makeAlert(
        scenarioName,
        "critical",
        "BUDGET",
        "Budget cap exceeded",
        `Projected spend of ₹${Math.round(budget.finalValue).toLocaleString("en-IN")} crore exceeds the ₹${budgetCapInrCrore.toLocaleString("en-IN")} crore cap.`
      )
    );
  }

  alerts.push(
    makeAlert(
      scenarioName,
      "info",
      null,
      "Simulation completed",
      `"${scenarioName}" finished projecting over ${Math.max(0, result.timeline.length - 1)} months.`
    )
  );

  return alerts;
}
