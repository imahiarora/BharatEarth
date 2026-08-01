package com.bharatearth.analytics;

import java.time.Instant;
import java.util.UUID;

public record RegionAnalyticsResponse(
    UUID regionId,
    String regionName,
    int districtCount,
    int cityCount,
    int projectCount,
    double totalBudgetInrCrore,
    double averageProgressPercent,
    int scenarioCount,
    int simulationRunCount,
    Instant generatedAt) {}
