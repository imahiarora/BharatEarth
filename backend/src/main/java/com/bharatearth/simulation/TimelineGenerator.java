package com.bharatearth.simulation;

import java.util.ArrayList;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Component;

/**
 * Walks a scenario's timeline one month at a time, calling {@link MetricCalculator} at each
 * step and carrying the resulting state forward. Month 0 of the returned timeline is always the
 * scenario's baseline, unmodified — this makes it easy for callers (and tests) to diff "before"
 * against "after" without special-casing the first entry.
 */
@Component
public class TimelineGenerator {

  private final MetricCalculator metricCalculator;

  public TimelineGenerator(MetricCalculator metricCalculator) {
    this.metricCalculator = metricCalculator;
  }

  public List<MetricSnapshot> generate(
      Map<MetricType, Double> baseline, List<InterventionEntry> interventions, int durationMonths) {
    List<MetricSnapshot> timeline = new ArrayList<>(durationMonths + 1);

    Map<MetricType, Double> current = new EnumMap<>(baseline);
    timeline.add(new MetricSnapshot(0, Map.copyOf(current)));

    for (int month = 1; month <= durationMonths; month++) {
      Map<MetricType, Double> targetDeltas = metricCalculator.targetDeltasForMonth(month, interventions);
      Map<MetricType, Double> next = new EnumMap<>(MetricType.class);

      for (MetricType metric : MetricType.values()) {
        double previous = current.get(metric);
        double baselineValue = baseline.get(metric);

        double updated =
            switch (metric) {
              case BUDGET -> metricCalculator.nextBudget(previous, metricCalculator.monthlyCost(month, interventions));
              case POPULATION -> metricCalculator.nextPopulation(
                  previous, targetDeltas.getOrDefault(MetricType.INFRASTRUCTURE, 0.0));
              default -> metricCalculator.nextIndexValue(
                  metric, previous, baselineValue, targetDeltas.getOrDefault(metric, 0.0));
            };

        next.put(metric, updated);
      }

      current = next;
      timeline.add(new MetricSnapshot(month, Map.copyOf(current)));
    }

    return List.copyOf(timeline);
  }
}
