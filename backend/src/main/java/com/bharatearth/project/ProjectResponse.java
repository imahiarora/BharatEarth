package com.bharatearth.project;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record ProjectResponse(
    UUID id,
    String name,
    ProjectType type,
    ProjectStatus status,
    UUID regionId,
    UUID districtId,
    String description,
    Double latitude,
    Double longitude,
    Double budgetInrCrore,
    Integer progressPercent,
    LocalDate startDate,
    LocalDate estimatedCompletionDate,
    Instant createdAt,
    Instant updatedAt) {}
