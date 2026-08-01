package com.bharatearth.simulation;

import java.util.EnumMap;
import java.util.Map;
import org.springframework.stereotype.Component;

/**
 * The engine's single source of truth for "what affects what, by how much". Two kinds of edges:
 *
 * <ul>
 *   <li><b>Primary edges</b> ({@link #primaryEffects}): {@code InterventionType -> MetricType},
 *       the steady-state metric shift achieved once an intervention is fully ramped in at 100
 *       intensity.
 *   <li><b>Secondary edges</b> ({@link #secondaryEffects}): {@code MetricType -> MetricType},
 *       how much of one metric's improvement this month spills over into another (e.g. less
 *       traffic also improves air quality). Applied as a single deterministic propagation pass
 *       per timestep — not iterated to convergence — so results stay stable and reproducible.
 * </ul>
 *
 * Every number here is a fixed, hand-authored constant. There is no learned model, no external
 * call, and no randomness anywhere in this class or anything that reads from it.
 */
@Component
public class ImpactGraph {

  private final Map<InterventionType, Map<MetricType, Double>> primaryEffects = new EnumMap<>(InterventionType.class);
  private final Map<InterventionType, Double> costPerUnitIntensity = new EnumMap<>(InterventionType.class);
  private final Map<MetricType, Map<MetricType, Double>> secondaryEffects = new EnumMap<>(MetricType.class);

  public ImpactGraph() {
    registerPrimaryEffects();
    registerCosts();
    registerSecondaryEffects();
  }

  private void registerPrimaryEffects() {
    put(InterventionType.METRO_EXPANSION, MetricType.TRAFFIC, -20.0);
    put(InterventionType.METRO_EXPANSION, MetricType.CARBON, -600.0);
    put(InterventionType.METRO_EXPANSION, MetricType.CITIZEN_HAPPINESS, 10.0);
    put(InterventionType.METRO_EXPANSION, MetricType.INFRASTRUCTURE, 15.0);
    put(InterventionType.METRO_EXPANSION, MetricType.AQI, -8.0);
    put(InterventionType.METRO_EXPANSION, MetricType.ENERGY, -3.0);

    put(InterventionType.SOLAR_CAPACITY, MetricType.ENERGY, 18.0);
    put(InterventionType.SOLAR_CAPACITY, MetricType.CARBON, -1200.0);
    put(InterventionType.SOLAR_CAPACITY, MetricType.GREEN_COVER, -2.0);
    put(InterventionType.SOLAR_CAPACITY, MetricType.CITIZEN_HAPPINESS, 3.0);

    put(InterventionType.AFFORESTATION, MetricType.GREEN_COVER, 12.0);
    put(InterventionType.AFFORESTATION, MetricType.AQI, -15.0);
    put(InterventionType.AFFORESTATION, MetricType.FLOOD_RISK, -8.0);
    put(InterventionType.AFFORESTATION, MetricType.CARBON, -400.0);
    put(InterventionType.AFFORESTATION, MetricType.CITIZEN_HAPPINESS, 5.0);

    put(InterventionType.TRAFFIC_MANAGEMENT, MetricType.TRAFFIC, -25.0);
    put(InterventionType.TRAFFIC_MANAGEMENT, MetricType.AQI, -6.0);
    put(InterventionType.TRAFFIC_MANAGEMENT, MetricType.CITIZEN_HAPPINESS, 6.0);
    put(InterventionType.TRAFFIC_MANAGEMENT, MetricType.INFRASTRUCTURE, 5.0);

    put(InterventionType.WATER_INFRASTRUCTURE, MetricType.WATER, 22.0);
    put(InterventionType.WATER_INFRASTRUCTURE, MetricType.FLOOD_RISK, -5.0);
    put(InterventionType.WATER_INFRASTRUCTURE, MetricType.CITIZEN_HAPPINESS, 4.0);
    put(InterventionType.WATER_INFRASTRUCTURE, MetricType.INFRASTRUCTURE, 8.0);

    put(InterventionType.FLOOD_DEFENSE, MetricType.FLOOD_RISK, -30.0);
    put(InterventionType.FLOOD_DEFENSE, MetricType.INFRASTRUCTURE, 10.0);
    put(InterventionType.FLOOD_DEFENSE, MetricType.CITIZEN_HAPPINESS, 5.0);

    put(InterventionType.HOSPITAL_EXPANSION, MetricType.CITIZEN_HAPPINESS, 12.0);
    put(InterventionType.HOSPITAL_EXPANSION, MetricType.INFRASTRUCTURE, 10.0);

    put(InterventionType.HIGHWAY_EXPANSION, MetricType.TRAFFIC, -12.0);
    put(InterventionType.HIGHWAY_EXPANSION, MetricType.INFRASTRUCTURE, 14.0);
    put(InterventionType.HIGHWAY_EXPANSION, MetricType.CARBON, 150.0);
    put(InterventionType.HIGHWAY_EXPANSION, MetricType.CITIZEN_HAPPINESS, 4.0);

    put(InterventionType.SMART_CITY_INITIATIVE, MetricType.INFRASTRUCTURE, 20.0);
    put(InterventionType.SMART_CITY_INITIATIVE, MetricType.CITIZEN_HAPPINESS, 15.0);
    put(InterventionType.SMART_CITY_INITIATIVE, MetricType.ENERGY, 8.0);
    put(InterventionType.SMART_CITY_INITIATIVE, MetricType.CARBON, -200.0);
  }

  private void registerCosts() {
    costPerUnitIntensity.put(InterventionType.METRO_EXPANSION, 25000.0);
    costPerUnitIntensity.put(InterventionType.SOLAR_CAPACITY, 9000.0);
    costPerUnitIntensity.put(InterventionType.AFFORESTATION, 800.0);
    costPerUnitIntensity.put(InterventionType.TRAFFIC_MANAGEMENT, 1500.0);
    costPerUnitIntensity.put(InterventionType.WATER_INFRASTRUCTURE, 4000.0);
    costPerUnitIntensity.put(InterventionType.FLOOD_DEFENSE, 6000.0);
    costPerUnitIntensity.put(InterventionType.HOSPITAL_EXPANSION, 2500.0);
    costPerUnitIntensity.put(InterventionType.HIGHWAY_EXPANSION, 12000.0);
    costPerUnitIntensity.put(InterventionType.SMART_CITY_INITIATIVE, 15000.0);
  }

  private void registerSecondaryEffects() {
    putSecondary(MetricType.TRAFFIC, MetricType.AQI, 0.25);
    putSecondary(MetricType.TRAFFIC, MetricType.CITIZEN_HAPPINESS, 0.20);
    putSecondary(MetricType.GREEN_COVER, MetricType.AQI, 0.30);
    putSecondary(MetricType.GREEN_COVER, MetricType.FLOOD_RISK, 0.15);
    putSecondary(MetricType.AQI, MetricType.CITIZEN_HAPPINESS, 0.15);
    putSecondary(MetricType.FLOOD_RISK, MetricType.CITIZEN_HAPPINESS, 0.10);
    putSecondary(MetricType.INFRASTRUCTURE, MetricType.CITIZEN_HAPPINESS, 0.10);
    putSecondary(MetricType.ENERGY, MetricType.CITIZEN_HAPPINESS, 0.05);
    putSecondary(MetricType.WATER, MetricType.CITIZEN_HAPPINESS, 0.08);
  }

  private void put(InterventionType intervention, MetricType metric, double fullIntensityDelta) {
    primaryEffects.computeIfAbsent(intervention, k -> new EnumMap<>(MetricType.class)).put(metric, fullIntensityDelta);
  }

  private void putSecondary(MetricType source, MetricType target, double weight) {
    secondaryEffects.computeIfAbsent(source, k -> new EnumMap<>(MetricType.class)).put(target, weight);
  }

  public Map<MetricType, Double> primaryEffectsOf(InterventionType type) {
    return primaryEffects.getOrDefault(type, Map.of());
  }

  public double costPerUnitIntensityOf(InterventionType type) {
    return costPerUnitIntensity.getOrDefault(type, 0.0);
  }

  public Map<MetricType, Double> secondaryEffectsOf(MetricType source) {
    return secondaryEffects.getOrDefault(source, Map.of());
  }
}
