package com.bharatearth.simulation;

import com.bharatearth.common.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Static catalogs describing the metrics the engine tracks and the interventions it accepts. */
@RestController
@RequestMapping("/twin/simulations")
@Tag(name = "Simulation — Catalogs", description = "Metric and intervention catalogs")
public class SimulationCatalogController {

  private final ImpactGraph impactGraph;

  public SimulationCatalogController(ImpactGraph impactGraph) {
    this.impactGraph = impactGraph;
  }

  @GetMapping("/metrics")
  @Operation(summary = "List the metrics the simulation engine tracks")
  public ApiResponse<List<MetricCatalogEntry>> metrics() {
    return ApiResponse.of(List.of(MetricType.values()).stream().map(MetricCatalogEntry::from).toList());
  }

  @GetMapping("/interventions")
  @Operation(summary = "List the interventions a scenario can configure")
  public ApiResponse<List<InterventionCatalogEntry>> interventions() {
    return ApiResponse.of(
        List.of(InterventionType.values()).stream()
            .map(
                type ->
                    new InterventionCatalogEntry(
                        type, type.displayName(), type.description(), impactGraph.costPerUnitIntensityOf(type)))
            .toList());
  }
}
