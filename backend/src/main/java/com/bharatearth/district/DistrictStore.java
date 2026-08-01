package com.bharatearth.district;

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

/** In-memory district catalog, seeded at startup from {@code data/districts.json}. */
@Component
public class DistrictStore {

  private final Map<UUID, District> byId = new ConcurrentHashMap<>();
  private final ObjectMapper objectMapper;

  public DistrictStore(ObjectMapper objectMapper) {
    this.objectMapper = objectMapper;
  }

  @PostConstruct
  void seed() throws IOException {
    try (InputStream in = new ClassPathResource("data/districts.json").getInputStream()) {
      List<District> seeded = objectMapper.readValue(in, new TypeReference<List<District>>() {});
      seeded.forEach(district -> byId.put(district.getId(), district));
    }
  }

  public List<District> findAll() {
    return List.copyOf(byId.values());
  }

  public List<District> findByRegionId(UUID regionId) {
    return byId.values().stream().filter(d -> d.getRegionId().equals(regionId)).toList();
  }

  public Optional<District> findById(UUID id) {
    return Optional.ofNullable(byId.get(id));
  }

  public boolean existsById(UUID id) {
    return byId.containsKey(id);
  }

  public List<District> findByNameContainingIgnoreCase(String name) {
    String needle = name.toLowerCase();
    return byId.values().stream().filter(d -> d.getName().toLowerCase().contains(needle)).toList();
  }
}
