package com.bharatearth.simulation;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.annotation.PostConstruct;
import java.io.IOException;
import java.io.InputStream;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

/** In-memory scenario store, seeded at startup from {@code data/scenarios.json}. */
@Component
public class ScenarioStore {

  private final Map<UUID, Scenario> byId = new ConcurrentHashMap<>();
  private final ObjectMapper objectMapper;

  public ScenarioStore(ObjectMapper objectMapper) {
    this.objectMapper = objectMapper;
  }

  @PostConstruct
  void seed() throws IOException {
    try (InputStream in = new ClassPathResource("data/scenarios.json").getInputStream()) {
      List<Scenario> seeded = objectMapper.readValue(in, new TypeReference<List<Scenario>>() {});
      seeded.forEach(scenario -> byId.put(scenario.getId(), scenario));
    }
  }

  public List<Scenario> findAll() {
    return List.copyOf(byId.values());
  }

  public List<Scenario> findByRegionId(UUID regionId) {
    return byId.values().stream().filter(s -> s.getRegionId().equals(regionId)).toList();
  }

  public Optional<Scenario> findById(UUID id) {
    return Optional.ofNullable(byId.get(id));
  }

  public boolean existsById(UUID id) {
    return byId.containsKey(id);
  }

  public Scenario save(Scenario scenario) {
    Instant now = Instant.now();
    if (scenario.getId() == null) {
      scenario.setId(UUID.randomUUID());
    }
    if (scenario.getCreatedAt() == null) {
      scenario.setCreatedAt(now);
    }
    scenario.setUpdatedAt(now);
    byId.put(scenario.getId(), scenario);
    return scenario;
  }

  public void deleteById(UUID id) {
    byId.remove(id);
  }
}
