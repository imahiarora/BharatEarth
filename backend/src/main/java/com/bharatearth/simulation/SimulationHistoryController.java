package com.bharatearth.simulation;

import com.bharatearth.common.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import java.util.UUID;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** Read access to past simulation runs. History is written automatically by {@link SimulationEngine}. */
@RestController
@RequestMapping("/twin/simulations/history")
@Tag(name = "Simulation — History", description = "Past simulation runs")
public class SimulationHistoryController {

  private final SimulationHistoryService simulationHistoryService;

  public SimulationHistoryController(SimulationHistoryService simulationHistoryService) {
    this.simulationHistoryService = simulationHistoryService;
  }

  @GetMapping
  @Operation(summary = "List past simulation runs", description = "Optionally filter by scenarioId or regionId.")
  public ApiResponse<List<SimulationHistorySummaryResponse>> findAll(
      @RequestParam(required = false) UUID scenarioId, @RequestParam(required = false) UUID regionId) {
    if (scenarioId != null) {
      return ApiResponse.of(simulationHistoryService.findByScenario(scenarioId));
    }
    if (regionId != null) {
      return ApiResponse.of(simulationHistoryService.findByRegion(regionId));
    }
    return ApiResponse.of(simulationHistoryService.findAll());
  }

  @GetMapping("/{id}")
  @Operation(summary = "Get a full past simulation result by history id")
  public ApiResponse<SimulationHistoryDetailResponse> findById(@PathVariable UUID id) {
    return ApiResponse.of(simulationHistoryService.findById(id));
  }
}
