package com.bharatearth.district;

import java.time.Instant;
import java.util.UUID;

public record DistrictResponse(
    UUID id, String name, UUID regionId, Double centroidLat, Double centroidLng, Long population,
    Instant createdAt, Instant updatedAt) {}
