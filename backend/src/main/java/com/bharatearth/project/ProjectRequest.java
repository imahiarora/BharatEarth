package com.bharatearth.project;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.UUID;

public record ProjectRequest(
    @NotNull @Size(min = 2, max = 160) String name,
    @NotNull ProjectType type,
    @NotNull ProjectStatus status,
    @NotNull UUID regionId,
    UUID districtId,
    @Size(max = 2000) String description,
    @DecimalMin("-90.0") @DecimalMax("90.0") Double latitude,
    @DecimalMin("-180.0") @DecimalMax("180.0") Double longitude,
    @Positive Double budgetInrCrore,
    @NotNull @Min(0) @Max(100) Integer progressPercent,
    LocalDate startDate,
    LocalDate estimatedCompletionDate) {}
