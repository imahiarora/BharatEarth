package com.bharatearth.simulation;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record ScenarioResponse(
    UUID id,
    String name,
    UUID regionId,
    String description,
    Integer durationMonths,
    Double budgetCapInrCrore,
    List<InterventionEntryDto> interventions,
    Instant createdAt,
    Instant updatedAt) {}
