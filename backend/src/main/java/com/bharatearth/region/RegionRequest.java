package com.bharatearth.region;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

/** Payload for creating or updating a region. Validated before it reaches the service layer. */
public record RegionRequest(
    @NotNull @Size(min = 2, max = 120) String name,
    @NotNull @Size(min = 2, max = 10) String code,
    @NotNull RegionType type,
    @NotNull @DecimalMin("-90.0") @DecimalMax("90.0") Double centroidLat,
    @NotNull @DecimalMin("-180.0") @DecimalMax("180.0") Double centroidLng,
    @Positive Long population,
    @Positive Double areaSqKm) {}
