package com.bharatearth.simulation;

import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Component;

/**
 * Computes each metric's next monthly value from its previous value, the scenario's baseline,
 * and the interventions active that month. Every formula here is a fixed, explicit closed-form
 * expression:
 *
 * <ul>
 *   <li>Most metrics use first-order convergence toward a target ({@code newValue = prev +
 *       rate * (target - prev)}) — a standard, deterministic control-system smoothing formula.
 *   <li>{@code POPULATION} compounds a fixed monthly growth rate plus an intervention-driven
 *       attraction bonus.
 *   <li>{@code BUDGET} monotonically decreases by the month's intervention spend.
 * </ul>
 *
 * No step depends on wall-clock time, external services, or randomness — the same inputs always
 * produce the same outputs, which is what "deterministic" means for this engine.
 */
@Component
public class MetricCalculator {

  private static final double CONVERGENCE_RATE = 0.15;
  private static final double POPULATION_BASE_MONTHLY_GROWTH = 0.0008; // ~1% per year
  private static final double POPULATION_BOOST_PER_INFRA_POINT = 0.00002;

  private final ImpactGraph impactGraph;

  public MetricCalculator(ImpactGraph impactGraph) {
    this.impactGraph = impactGraph;
  }

  /** Fraction (0-1) of an intervention's full effect that is "live" at the given month. */
  public double rampFactor(int month, InterventionEntry entry) {
    int start = entry.getStartMonth();
    int end = start + entry.getDurationMonths();
    if (month < start) return 0.0;
    if (month >= end) return 1.0;
    return (double) (month - start + 1) / entry.getDurationMonths();
  }

  /** Total intervention spend (INR crore) incurred during the given month. */
  public double monthlyCost(int month, List<InterventionEntry> interventions) {
    double total = 0.0;
    for (InterventionEntry entry : interventions) {
      int start = entry.getStartMonth();
      int end = start + entry.getDurationMonths();
      if (month >= start && month < end) {
        double fullCost = impactGraph.costPerUnitIntensityOf(entry.getType()) * (entry.getIntensity() / 100.0);
        total += fullCost / entry.getDurationMonths();
      }
    }
    return total;
  }

  /**
   * Accumulates every active intervention's primary effect for this month, then applies one
   * deterministic secondary-propagation pass on top. Returns the total target delta (vs.
   * baseline) for every metric that has one.
   */
  public Map<MetricType, Double> targetDeltasForMonth(int month, List<InterventionEntry> interventions) {
    Map<MetricType, Double> primary = new EnumMap<>(MetricType.class);

    for (InterventionEntry entry : interventions) {
      double contribution = (entry.getIntensity() / 100.0) * rampFactor(month, entry);
      if (contribution <= 0) continue;

      for (Map.Entry<MetricType, Double> effect : impactGraph.primaryEffectsOf(entry.getType()).entrySet()) {
        primary.merge(effect.getKey(), effect.getValue() * contribution, Double::sum);
      }
    }

    Map<MetricType, Double> total = new EnumMap<>(primary);
    for (Map.Entry<MetricType, Double> primaryDelta : primary.entrySet()) {
      for (Map.Entry<MetricType, Double> secondary :
          impactGraph.secondaryEffectsOf(primaryDelta.getKey()).entrySet()) {
        total.merge(secondary.getKey(), secondary.getValue() * primaryDelta.getValue(), Double::sum);
      }
    }
    return total;
  }

  /** Advances one "index-like" metric (AQI, traffic, green cover, ...) one month toward its target. */
  public double nextIndexValue(MetricType metric, double previousValue, double baseline, double targetDelta) {
    double target = baseline + targetDelta;
    double next = previousValue + CONVERGENCE_RATE * (target - previousValue);
    return clamp(metric, next);
  }

  public double nextBudget(double previousBudget, double monthlyCost) {
    return previousBudget - monthlyCost;
  }

  public double nextPopulation(double previousPopulation, double infrastructureTargetDelta) {
    double growthRate =
        POPULATION_BASE_MONTHLY_GROWTH + Math.max(0, infrastructureTargetDelta) * POPULATION_BOOST_PER_INFRA_POINT;
    return Math.max(0, previousPopulation * (1 + growthRate));
  }

  private double clamp(MetricType metric, double value) {
    return switch (metric) {
      case AQI -> Math.max(0, Math.min(500, value));
      case FLOOD_RISK, TRAFFIC, ENERGY, WATER, GREEN_COVER, CITIZEN_HAPPINESS, INFRASTRUCTURE ->
          Math.max(0, Math.min(100, value));
      case CARBON -> Math.max(0, value);
      case BUDGET, POPULATION -> value; // handled by their own dedicated update methods, not this clamp
    };
  }
}
