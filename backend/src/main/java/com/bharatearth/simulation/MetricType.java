package com.bharatearth.simulation;

/**
 * The eleven quantities the simulation engine tracks over a scenario's timeline. Each carries
 * its own unit and a {@code higherIsBetter} flag so the frontend can render trend arrows/colors
 * correctly without hardcoding per-metric logic.
 */
public enum MetricType {
  AQI("Air Quality Index", "AQI", false),
  FLOOD_RISK("Flood Risk", "index (0-100)", false),
  CARBON("Carbon Emissions", "kt CO2e / year", false),
  TRAFFIC("Traffic Congestion", "index (0-100)", false),
  ENERGY("Energy Grid Reliability", "% availability", true),
  WATER("Water Availability", "index (0-100)", true),
  BUDGET("Remaining Budget", "INR crore", true),
  GREEN_COVER("Green Cover", "% of land area", true),
  POPULATION("Population", "residents", true),
  CITIZEN_HAPPINESS("Citizen Happiness", "index (0-100)", true),
  INFRASTRUCTURE("Infrastructure Readiness", "index (0-100)", true);

  private final String displayName;
  private final String unit;
  private final boolean higherIsBetter;

  MetricType(String displayName, String unit, boolean higherIsBetter) {
    this.displayName = displayName;
    this.unit = unit;
    this.higherIsBetter = higherIsBetter;
  }

  public String displayName() {
    return displayName;
  }

  public String unit() {
    return unit;
  }

  public boolean higherIsBetter() {
    return higherIsBetter;
  }
}
