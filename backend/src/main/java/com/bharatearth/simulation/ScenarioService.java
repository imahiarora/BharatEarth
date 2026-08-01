package com.bharatearth.simulation;

import java.util.List;
import java.util.UUID;

public interface ScenarioService {

  List<ScenarioResponse> findAll();

  List<ScenarioResponse> findByRegion(UUID regionId);

  ScenarioResponse findById(UUID id);

  ScenarioResponse create(ScenarioRequest request);

  ScenarioResponse update(UUID id, ScenarioRequest request);

  void delete(UUID id);

  /** Returns the stored entity — used internally by {@link SimulationEngine}, which needs the raw interventions. */
  Scenario getEntityOrThrow(UUID id);
}
