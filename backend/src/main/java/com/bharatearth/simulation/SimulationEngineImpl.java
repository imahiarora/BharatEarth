package com.bharatearth.simulation;

import com.bharatearth.common.exception.ResourceNotFoundException;
import com.bharatearth.region.Region;
import com.bharatearth.region.RegionStore;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.Instant;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.stereotype.Service;

/**
 * Orchestrates a scenario run: builds the baseline metric state, delegates to {@link
 * TimelineGenerator} for the month-by-month projection, computes summary deltas, and persists a
 * {@link SimulationHistory} record of the result. Contains no randomness and makes no calls to
 * any external or AI service — every number produced is a deterministic function of the
 * scenario's stored configuration and the fixed coefficients in {@link ImpactGraph}.
 */
@Service
public class SimulationEngineImpl implements SimulationEngine {

  /** Used for metrics this platform has no real regional data source for yet (AQI, traffic, ...). */
  private static final Map<MetricType, Double> ILLUSTRATIVE_BASELINE_DEFAULTS = buildDefaults();
  private static final double DEFAULT_BUDGET_CAP_CRORE = 10000.0;

  private final ScenarioService scenarioService;
  private final RegionStore regionStore;
  private final TimelineGenerator timelineGenerator;
  private final SimulationHistoryStore simulationHistoryStore;
  private final ObjectMapper objectMapper;

  public SimulationEngineImpl(
      ScenarioService scenarioService,
      RegionStore regionStore,
      TimelineGenerator timelineGenerator,
      SimulationHistoryStore simulationHistoryStore,
      ObjectMapper objectMapper) {
    this.scenarioService = scenarioService;
    this.regionStore = regionStore;
    this.timelineGenerator = timelineGenerator;
    this.simulationHistoryStore = simulationHistoryStore;
    this.objectMapper = objectMapper;
  }

  @Override
  public SimulationResult run(UUID scenarioId) {
    Scenario scenario = scenarioService.getEntityOrThrow(scenarioId);
    Region region =
        regionStore
            .findById(scenario.getRegionId())
            .orElseThrow(() -> new ResourceNotFoundException("Region", scenario.getRegionId()));

    Map<MetricType, Double> baseline = buildBaseline(scenario, region);
    List<MetricSnapshot> timeline =
        timelineGenerator.generate(baseline, scenario.getInterventions(), scenario.getDurationMonths());
    List<MetricDelta> summary = buildSummary(baseline, timeline.get(timeline.size() - 1));

    SimulationResult result =
        new SimulationResult(scenario.getId(), scenario.getRegionId(), Instant.now(), timeline, summary);
    persistHistory(scenario, result);
    return result;
  }

  private Map<MetricType, Double> buildBaseline(Scenario scenario, Region region) {
    Map<MetricType, Double> baseline = new EnumMap<>(ILLUSTRATIVE_BASELINE_DEFAULTS);
    baseline.put(
        MetricType.POPULATION, region.getPopulation() != null ? region.getPopulation().doubleValue() : 1_000_000.0);
    baseline.put(
        MetricType.BUDGET,
        scenario.getBudgetCapInrCrore() != null ? scenario.getBudgetCapInrCrore() : DEFAULT_BUDGET_CAP_CRORE);
    return baseline;
  }

  private List<MetricDelta> buildSummary(Map<MetricType, Double> baseline, MetricSnapshot finalSnapshot) {
    return List.of(MetricType.values()).stream()
        .map(
            metric -> {
              double base = baseline.get(metric);
              double finalValue = finalSnapshot.values().get(metric);
              double absoluteChange = finalValue - base;
              double percentChange = base == 0 ? 0.0 : (absoluteChange / Math.abs(base)) * 100.0;
              return new MetricDelta(metric, base, finalValue, absoluteChange, percentChange);
            })
        .toList();
  }

  private void persistHistory(Scenario scenario, SimulationResult result) {
    try {
      String resultJson = objectMapper.writeValueAsString(result);
      SimulationHistory history =
          SimulationHistory.builder()
              .scenarioId(scenario.getId())
              .regionId(scenario.getRegionId())
              .scenarioName(scenario.getName())
              .durationMonths(scenario.getDurationMonths())
              .resultJson(resultJson)
              .build();
      simulationHistoryStore.save(history);
    } catch (JsonProcessingException e) {
      throw new IllegalStateException("Failed to serialize simulation result for history storage", e);
    }
  }

  private static Map<MetricType, Double> buildDefaults() {
    Map<MetricType, Double> defaults = new EnumMap<>(MetricType.class);
    defaults.put(MetricType.AQI, 150.0);
    defaults.put(MetricType.FLOOD_RISK, 35.0);
    defaults.put(MetricType.CARBON, 5000.0);
    defaults.put(MetricType.TRAFFIC, 55.0);
    defaults.put(MetricType.ENERGY, 78.0);
    defaults.put(MetricType.WATER, 65.0);
    defaults.put(MetricType.GREEN_COVER, 22.0);
    defaults.put(MetricType.CITIZEN_HAPPINESS, 60.0);
    defaults.put(MetricType.INFRASTRUCTURE, 50.0);
    return defaults;
  }
}
