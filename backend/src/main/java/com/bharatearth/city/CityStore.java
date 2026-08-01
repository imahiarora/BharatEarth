package com.bharatearth.city;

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

/** In-memory city catalog, seeded at startup from {@code data/cities.json}. */
@Component
public class CityStore {

  private final Map<UUID, City> byId = new ConcurrentHashMap<>();
  private final ObjectMapper objectMapper;

  public CityStore(ObjectMapper objectMapper) {
    this.objectMapper = objectMapper;
  }

  @PostConstruct
  void seed() throws IOException {
    try (InputStream in = new ClassPathResource("data/cities.json").getInputStream()) {
      List<City> seeded = objectMapper.readValue(in, new TypeReference<List<City>>() {});
      seeded.forEach(city -> byId.put(city.getId(), city));
    }
  }

  public List<City> findAll() {
    return List.copyOf(byId.values());
  }

  public List<City> findByRegionId(UUID regionId) {
    return byId.values().stream().filter(c -> c.getRegionId().equals(regionId)).toList();
  }

  public List<City> findByDistrictId(UUID districtId) {
    return byId.values().stream().filter(c -> c.getDistrictId().equals(districtId)).toList();
  }

  public Optional<City> findById(UUID id) {
    return Optional.ofNullable(byId.get(id));
  }

  public List<City> findByNameContainingIgnoreCase(String name) {
    String needle = name.toLowerCase();
    return byId.values().stream().filter(c -> c.getName().toLowerCase().contains(needle)).toList();
  }
}
