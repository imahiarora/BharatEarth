package com.bharatearth.simulation;

import java.util.List;
import java.util.UUID;

public interface SimulationHistoryService {

  List<SimulationHistorySummaryResponse> findAll();

  List<SimulationHistorySummaryResponse> findByScenario(UUID scenarioId);

  List<SimulationHistorySummaryResponse> findByRegion(UUID regionId);

  SimulationHistoryDetailResponse findById(UUID id);
}
