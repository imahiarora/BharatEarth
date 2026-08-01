package com.bharatearth.region;

import java.time.Instant;
import java.util.UUID;

/** Read-facing shape of a region — decoupled from the storage type so internal changes don't leak into the API contract. */
public record RegionResponse(
    UUID id,
    String name,
    String code,
    RegionType type,
    Double centroidLat,
    Double centroidLng,
    Long population,
    Double areaSqKm,
    Instant createdAt,
    Instant updatedAt) {}
