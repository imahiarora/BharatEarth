package com.bharatearth.location;

import java.util.UUID;

/** A single match from a cross-hierarchy location search. */
public record LocationSearchResult(
    UUID id, String name, LocationType type, Double latitude, Double longitude, UUID parentRegionId) {

  public enum LocationType {
    REGION,
    DISTRICT,
    CITY
  }
}
