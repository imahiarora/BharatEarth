package com.bharatearth.analytics;

import com.bharatearth.city.CityStore;
import com.bharatearth.common.exception.ResourceNotFoundException;
import com.bharatearth.district.DistrictStore;
import com.bharatearth.project.Project;
import com.bharatearth.project.ProjectStatus;
import com.bharatearth.project.ProjectStore;
import com.bharatearth.project.ProjectType;
import com.bharatearth.region.Region;
import com.bharatearth.region.RegionStore;
import com.bharatearth.simulation.SimulationHistoryStore;
import com.bharatearth.simulation.Scenario;
import com.bharatearth.simulation.ScenarioStore;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;

/**
 * Read-only rollups computed live over the other domains' in-memory stores — this module owns no
 * persistence of its own, only aggregation logic.
 */
@Service
public class AnalyticsServiceImpl implements AnalyticsService {

  private final RegionStore regionStore;
  private final DistrictStore districtStore;
  private final CityStore cityStore;
  private final ProjectStore projectStore;
  private final ScenarioStore scenarioStore;
  private final SimulationHistoryStore simulationHistoryStore;

  public AnalyticsServiceImpl(
      RegionStore regionStore,
      DistrictStore districtStore,
      CityStore cityStore,
      ProjectStore projectStore,
      ScenarioStore scenarioStore,
      SimulationHistoryStore simulationHistoryStore) {
    this.regionStore = regionStore;
    this.districtStore = districtStore;
    this.cityStore = cityStore;
    this.projectStore = projectStore;
    this.scenarioStore = scenarioStore;
    this.simulationHistoryStore = simulationHistoryStore;
  }

  @Override
  public AnalyticsOverviewResponse overview() {
    List<Project> projects = projectStore.findAll();

    Map<ProjectStatus, Long> byStatus =
        projects.stream().collect(Collectors.groupingBy(Project::getStatus, Collectors.counting()));
    Map<ProjectType, Long> byType =
        projects.stream().collect(Collectors.groupingBy(Project::getType, Collectors.counting()));

    double totalBudget = projects.stream().mapToDouble(p -> orZero(p.getBudgetInrCrore())).sum();
    double avgProgress = projects.stream().mapToInt(Project::getProgressPercent).average().orElse(0.0);

    return new AnalyticsOverviewResponse(
        regionStore.findAll().size(),
        districtStore.findAll().size(),
        cityStore.findAll().size(),
        projects.size(),
        byStatus,
        byType,
        totalBudget,
        avgProgress,
        scenarioStore.findAll().size(),
        simulationHistoryStore.findAllByOrderByRanAtDesc().size(),
        Instant.now());
  }

  @Override
  public RegionAnalyticsResponse regionAnalytics(UUID regionId) {
    Region region = regionStore.findById(regionId).orElseThrow(() -> new ResourceNotFoundException("Region", regionId));

    List<Project> regionProjects = projectStore.findByRegionId(regionId);
    double totalBudget = regionProjects.stream().mapToDouble(p -> orZero(p.getBudgetInrCrore())).sum();
    double avgProgress = regionProjects.stream().mapToInt(Project::getProgressPercent).average().orElse(0.0);

    List<Scenario> regionScenarios = scenarioStore.findByRegionId(regionId);
    int simulationRuns = simulationHistoryStore.findByRegionIdOrderByRanAtDesc(regionId).size();

    return new RegionAnalyticsResponse(
        region.getId(),
        region.getName(),
        districtStore.findByRegionId(regionId).size(),
        cityStore.findByRegionId(regionId).size(),
        regionProjects.size(),
        totalBudget,
        avgProgress,
        regionScenarios.size(),
        simulationRuns,
        Instant.now());
  }

  private static double orZero(Double value) {
    return value == null ? 0.0 : value;
  }
}
