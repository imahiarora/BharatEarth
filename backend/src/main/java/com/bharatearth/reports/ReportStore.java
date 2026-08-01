package com.bharatearth.reports;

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

/** In-memory report catalog, seeded at startup from {@code data/reports.json}. */
@Component
public class ReportStore {

  private final Map<UUID, Report> byId = new ConcurrentHashMap<>();
  private final ObjectMapper objectMapper;

  public ReportStore(ObjectMapper objectMapper) {
    this.objectMapper = objectMapper;
  }

  @PostConstruct
  void seed() throws IOException {
    try (InputStream in = new ClassPathResource("data/reports.json").getInputStream()) {
      List<Report> seeded = objectMapper.readValue(in, new TypeReference<List<Report>>() {});
      seeded.forEach(report -> byId.put(report.getId(), report));
    }
  }

  public List<Report> findAll() {
    return List.copyOf(byId.values());
  }

  public List<Report> findByRegionId(UUID regionId) {
    return byId.values().stream().filter(r -> regionId.equals(r.getRegionId())).toList();
  }

  public List<Report> findByType(ReportType type) {
    return byId.values().stream().filter(r -> r.getType() == type).toList();
  }

  public Optional<Report> findById(UUID id) {
    return Optional.ofNullable(byId.get(id));
  }
}
