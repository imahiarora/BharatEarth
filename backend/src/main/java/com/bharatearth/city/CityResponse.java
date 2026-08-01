package com.bharatearth.city;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.time.Instant;
import java.util.UUID;

public record CityResponse(
    UUID id,
    String name,
    UUID regionId,
    UUID districtId,
    Double latitude,
    Double longitude,
    CityTier tier,
    @JsonProperty("isStateCapital") boolean isStateCapital,
    Long population,
    Integer elevationMeters,
    Instant createdAt,
    Instant updatedAt) {}
