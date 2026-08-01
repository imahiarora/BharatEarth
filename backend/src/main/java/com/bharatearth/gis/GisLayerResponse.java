package com.bharatearth.gis;

/**
 * Describes one togglable layer in the twin's map. This is metadata only — actual tile/imagery
 * serving is out of scope for this service; {@code sourceKind} tells the frontend how to treat
 * the layer (e.g. render it from other API data it already has, versus a future dedicated feed).
 */
public record GisLayerResponse(
    String id, String name, GisLayerType type, String description, boolean enabledByDefault, String sourceKind) {

  public enum GisLayerType {
    ADMINISTRATIVE,
    TERRAIN,
    SATELLITE,
    CLIMATE
  }
}
