package com.bharatearth.simulation;

public record MetricCatalogEntry(MetricType id, String displayName, String unit, boolean higherIsBetter) {

  public static MetricCatalogEntry from(MetricType type) {
    return new MetricCatalogEntry(type, type.displayName(), type.unit(), type.higherIsBetter());
  }
}
