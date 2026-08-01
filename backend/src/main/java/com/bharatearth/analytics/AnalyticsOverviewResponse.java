package com.bharatearth.analytics;

import com.bharatearth.project.ProjectStatus;
import com.bharatearth.project.ProjectType;
import java.time.Instant;
import java.util.Map;

public record AnalyticsOverviewResponse(
    int totalRegions,
    int totalDistricts,
    int totalCities,
    int totalProjects,
    Map<ProjectStatus, Long> projectsByStatus,
    Map<ProjectType, Long> projectsByType,
    double totalBudgetInrCrore,
    double averageProgressPercent,
    int totalScenarios,
    int totalSimulationRuns,
    Instant generatedAt) {}
