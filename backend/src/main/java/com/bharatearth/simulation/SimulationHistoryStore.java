package com.bharatearth.simulation;

import java.time.Instant;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.stereotype.Component;

/** In-memory store of past simulation runs. Not seeded — populated as scenarios are run. */
@Component
public class SimulationHistoryStore {

  private final Map<UUID, SimulationHistory> byId = new ConcurrentHashMap<>();

  public SimulationHistory save(SimulationHistory history) {
    if (history.getId() == null) {
      history.setId(UUID.randomUUID());
    }
    if (history.getRanAt() == null) {
      history.setRanAt(Instant.now());
    }
    byId.put(history.getId(), history);
    return history;
  }

  public Optional<SimulationHistory> findById(UUID id) {
    return Optional.ofNullable(byId.get(id));
  }

  public List<SimulationHistory> findAllByOrderByRanAtDesc() {
    return byId.values().stream().sorted(Comparator.comparing(SimulationHistory::getRanAt).reversed()).toList();
  }

  public List<SimulationHistory> findByScenarioIdOrderByRanAtDesc(UUID scenarioId) {
    return byId.values().stream()
        .filter(h -> h.getScenarioId().equals(scenarioId))
        .sorted(Comparator.comparing(SimulationHistory::getRanAt).reversed())
        .toList();
  }

  public List<SimulationHistory> findByRegionIdOrderByRanAtDesc(UUID regionId) {
    return byId.values().stream()
        .filter(h -> h.getRegionId().equals(regionId))
        .sorted(Comparator.comparing(SimulationHistory::getRanAt).reversed())
        .toList();
  }
}
