package com.bharatearth.simulation;

/**
 * A configurable lever a {@link Scenario} can apply. Distinct from {@code ProjectType} (Mission
 * Planner) on purpose: a project is a tracked real-world record, while an intervention is a
 * simulation input with a tunable intensity — the same physical idea ("build a metro") shows up
 * in both domains but is modeled differently because the two features have different jobs.
 */
public enum InterventionType {
  METRO_EXPANSION("Metro Expansion", "Add or extend metro rail capacity."),
  SOLAR_CAPACITY("Solar Capacity", "Add utility-scale solar generation capacity."),
  AFFORESTATION("Afforestation Drive", "Expand green cover through planned tree planting."),
  TRAFFIC_MANAGEMENT("Traffic Management", "Deploy smart signaling and congestion management."),
  WATER_INFRASTRUCTURE("Water Infrastructure", "Expand treatment and distribution capacity."),
  FLOOD_DEFENSE("Flood Defense", "Build embankments, drainage and early-warning systems."),
  HOSPITAL_EXPANSION("Hospital Expansion", "Add healthcare capacity and facilities."),
  HIGHWAY_EXPANSION("Highway Expansion", "Add or widen highway corridors."),
  SMART_CITY_INITIATIVE("Smart City Initiative", "Broad digital-governance and services modernization.");

  private final String displayName;
  private final String description;

  InterventionType(String displayName, String description) {
    this.displayName = displayName;
    this.description = description;
  }

  public String displayName() {
    return displayName;
  }

  public String description() {
    return description;
  }
}
