package com.bharatearth.simulation;

import com.bharatearth.common.exception.ResourceNotFoundException;
import com.bharatearth.region.RegionStore;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;

@Service
public class ScenarioServiceImpl implements ScenarioService {

  private final ScenarioStore scenarioStore;
  private final RegionStore regionStore;
  private final ScenarioMapper scenarioMapper;

  public ScenarioServiceImpl(ScenarioStore scenarioStore, RegionStore regionStore, ScenarioMapper scenarioMapper) {
    this.scenarioStore = scenarioStore;
    this.regionStore = regionStore;
    this.scenarioMapper = scenarioMapper;
  }

  @Override
  public List<ScenarioResponse> findAll() {
    return scenarioStore.findAll().stream().map(scenarioMapper::toResponse).toList();
  }

  @Override
  public List<ScenarioResponse> findByRegion(UUID regionId) {
    return scenarioStore.findByRegionId(regionId).stream().map(scenarioMapper::toResponse).toList();
  }

  @Override
  public ScenarioResponse findById(UUID id) {
    return scenarioMapper.toResponse(getEntityOrThrow(id));
  }

  @Override
  public ScenarioResponse create(ScenarioRequest request) {
    requireRegionExists(request.regionId());
    Scenario saved = scenarioStore.save(scenarioMapper.toEntity(request));
    return scenarioMapper.toResponse(saved);
  }

  @Override
  public ScenarioResponse update(UUID id, ScenarioRequest request) {
    requireRegionExists(request.regionId());
    Scenario scenario = getEntityOrThrow(id);
    scenarioMapper.applyUpdate(scenario, request);
    return scenarioMapper.toResponse(scenarioStore.save(scenario));
  }

  @Override
  public void delete(UUID id) {
    if (!scenarioStore.existsById(id)) {
      throw new ResourceNotFoundException("Scenario", id);
    }
    scenarioStore.deleteById(id);
  }

  @Override
  public Scenario getEntityOrThrow(UUID id) {
    return scenarioStore.findById(id).orElseThrow(() -> new ResourceNotFoundException("Scenario", id));
  }

  private void requireRegionExists(UUID regionId) {
    if (!regionStore.existsById(regionId)) {
      throw new ResourceNotFoundException("Region", regionId);
    }
  }
}
