package com.bharatearth.simulation;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record SimulationResult(
    UUID scenarioId, UUID regionId, Instant generatedAt, List<MetricSnapshot> timeline, List<MetricDelta> summary) {}
