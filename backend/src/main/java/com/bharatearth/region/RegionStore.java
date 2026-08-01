package com.bharatearth.region;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.annotation.PostConstruct;
import java.io.IOException;
import java.io.InputStream;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

/** In-memory region catalog, seeded at startup from {@code data/regions.json}. */
@Component
public class RegionStore {

  private final Map<UUID, Region> byId = new ConcurrentHashMap<>();
  private final ObjectMapper objectMapper;

  public RegionStore(ObjectMapper objectMapper) {
    this.objectMapper = objectMapper;
  }

  @PostConstruct
  void seed() throws IOException {
    try (InputStream in = new ClassPathResource("data/regions.json").getInputStream()) {
      List<Region> seeded = objectMapper.readValue(in, new TypeReference<List<Region>>() {});
      seeded.forEach(region -> byId.put(region.getId(), region));
    }
  }

  public List<Region> findAll() {
    return List.copyOf(byId.values());
  }

  public Optional<Region> findById(UUID id) {
    return Optional.ofNullable(byId.get(id));
  }

  public boolean existsById(UUID id) {
    return byId.containsKey(id);
  }

  public Optional<Region> findByCodeIgnoreCase(String code) {
    return byId.values().stream().filter(r -> r.getCode().equalsIgnoreCase(code)).findFirst();
  }

  public boolean existsByCodeIgnoreCase(String code) {
    return findByCodeIgnoreCase(code).isPresent();
  }

  public List<Region> findByNameContainingIgnoreCase(String name) {
    String needle = name.toLowerCase();
    return byId.values().stream().filter(r -> r.getName().toLowerCase().contains(needle)).toList();
  }

  public Region save(Region region) {
    java.time.Instant now = java.time.Instant.now();
    if (region.getId() == null) {
      region.setId(UUID.randomUUID());
    }
    if (region.getCreatedAt() == null) {
      region.setCreatedAt(now);
    }
    region.setUpdatedAt(now);
    byId.put(region.getId(), region);
    return region;
  }

  public void deleteById(UUID id) {
    byId.remove(id);
  }
}
