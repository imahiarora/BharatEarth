package com.bharatearth.simulation;

import com.bharatearth.common.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

/**
 * CRUD for simulation scenarios plus the run trigger. Reads and running a scenario are public;
 * creating/editing/deleting a scenario requires {@code ROLE_ADMIN} (covered by the generic
 * {@code /twin/**} rule in {@code SecurityConfig}, with an explicit carve-out for {@code run}).
 */
@RestController
@RequestMapping("/twin/simulations/scenarios")
@Tag(name = "Simulation — Scenarios", description = "Simulation scenario configuration and execution")
public class ScenarioController {

  private final ScenarioService scenarioService;
  private final SimulationEngine simulationEngine;

  public ScenarioController(ScenarioService scenarioService, SimulationEngine simulationEngine) {
    this.scenarioService = scenarioService;
    this.simulationEngine = simulationEngine;
  }

  @GetMapping
  @Operation(summary = "List scenarios", description = "Optionally filter by regionId.")
  public ApiResponse<List<ScenarioResponse>> findAll(@RequestParam(required = false) UUID regionId) {
    return ApiResponse.of(regionId != null ? scenarioService.findByRegion(regionId) : scenarioService.findAll());
  }

  @GetMapping("/{id}")
  @Operation(summary = "Get a scenario by id")
  public ApiResponse<ScenarioResponse> findById(@PathVariable UUID id) {
    return ApiResponse.of(scenarioService.findById(id));
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  @SecurityRequirement(name = "bearerAuth")
  @Operation(summary = "Create a scenario", description = "Requires the ADMIN role.")
  public ResponseEntity<ApiResponse<ScenarioResponse>> create(@Valid @RequestBody ScenarioRequest request) {
    ScenarioResponse created = scenarioService.create(request);
    URI location =
        ServletUriComponentsBuilder.fromCurrentRequest().path("/{id}").buildAndExpand(created.id()).toUri();
    return ResponseEntity.created(location).body(ApiResponse.of(created));
  }

  @PutMapping("/{id}")
  @SecurityRequirement(name = "bearerAuth")
  @Operation(summary = "Update a scenario", description = "Requires the ADMIN role.")
  public ApiResponse<ScenarioResponse> update(@PathVariable UUID id, @Valid @RequestBody ScenarioRequest request) {
    return ApiResponse.of(scenarioService.update(id, request));
  }

  @DeleteMapping("/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  @SecurityRequirement(name = "bearerAuth")
  @Operation(summary = "Delete a scenario", description = "Requires the ADMIN role.")
  public void delete(@PathVariable UUID id) {
    scenarioService.delete(id);
  }

  @PostMapping("/{id}/run")
  @Operation(
      summary = "Run a scenario",
      description = "Public — deterministic and read-only with respect to the scenario itself; writes a history record.")
  public ApiResponse<SimulationResult> run(@PathVariable UUID id) {
    return ApiResponse.of(simulationEngine.run(id));
  }
}
