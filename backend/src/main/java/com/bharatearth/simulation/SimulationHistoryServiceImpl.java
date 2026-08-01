package com.bharatearth.simulation;

import com.bharatearth.common.exception.ResourceNotFoundException;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;

@Service
public class SimulationHistoryServiceImpl implements SimulationHistoryService {

  private final SimulationHistoryStore simulationHistoryStore;
  private final ObjectMapper objectMapper;

  public SimulationHistoryServiceImpl(SimulationHistoryStore simulationHistoryStore, ObjectMapper objectMapper) {
    this.simulationHistoryStore = simulationHistoryStore;
    this.objectMapper = objectMapper;
  }

  @Override
  public List<SimulationHistorySummaryResponse> findAll() {
    return simulationHistoryStore.findAllByOrderByRanAtDesc().stream().map(this::toSummary).toList();
  }

  @Override
  public List<SimulationHistorySummaryResponse> findByScenario(UUID scenarioId) {
    return simulationHistoryStore.findByScenarioIdOrderByRanAtDesc(scenarioId).stream()
        .map(this::toSummary)
        .toList();
  }

  @Override
  public List<SimulationHistorySummaryResponse> findByRegion(UUID regionId) {
    return simulationHistoryStore.findByRegionIdOrderByRanAtDesc(regionId).stream()
        .map(this::toSummary)
        .toList();
  }

  @Override
  public SimulationHistoryDetailResponse findById(UUID id) {
    SimulationHistory history =
        simulationHistoryStore.findById(id).orElseThrow(() -> new ResourceNotFoundException("SimulationHistory", id));
    return toDetail(history);
  }

  private SimulationHistorySummaryResponse toSummary(SimulationHistory history) {
    return new SimulationHistorySummaryResponse(
        history.getId(),
        history.getScenarioId(),
        history.getRegionId(),
        history.getScenarioName(),
        history.getDurationMonths(),
        history.getRanAt());
  }

  private SimulationHistoryDetailResponse toDetail(SimulationHistory history) {
    try {
      SimulationResult result = objectMapper.readValue(history.getResultJson(), SimulationResult.class);
      return new SimulationHistoryDetailResponse(
          history.getId(),
          history.getScenarioId(),
          history.getRegionId(),
          history.getScenarioName(),
          history.getDurationMonths(),
          history.getRanAt(),
          result);
    } catch (JsonProcessingException e) {
      throw new IllegalStateException("Failed to deserialize stored simulation result", e);
    }
  }
}
