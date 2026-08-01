package com.bharatearth.simulation;

import java.time.Instant;
import java.util.UUID;

public record SimulationHistoryDetailResponse(
    UUID id,
    UUID scenarioId,
    UUID regionId,
    String scenarioName,
    Integer durationMonths,
    Instant ranAt,
    SimulationResult result) {}
