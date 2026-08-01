package com.bharatearth.project;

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

/** In-memory project store, seeded at startup from {@code data/projects.json}. */
@Component
public class ProjectStore {

  private final Map<UUID, Project> byId = new ConcurrentHashMap<>();
  private final ObjectMapper objectMapper;

  public ProjectStore(ObjectMapper objectMapper) {
    this.objectMapper = objectMapper;
  }

  @PostConstruct
  void seed() throws IOException {
    try (InputStream in = new ClassPathResource("data/projects.json").getInputStream()) {
      List<Project> seeded = objectMapper.readValue(in, new TypeReference<List<Project>>() {});
      seeded.forEach(project -> byId.put(project.getId(), project));
    }
  }

  public List<Project> findAll() {
    return List.copyOf(byId.values());
  }

  public List<Project> findByRegionId(UUID regionId) {
    return byId.values().stream().filter(p -> p.getRegionId().equals(regionId)).toList();
  }

  public List<Project> findByType(ProjectType type) {
    return byId.values().stream().filter(p -> p.getType() == type).toList();
  }

  public List<Project> findByStatus(ProjectStatus status) {
    return byId.values().stream().filter(p -> p.getStatus() == status).toList();
  }

  public Optional<Project> findById(UUID id) {
    return Optional.ofNullable(byId.get(id));
  }

  public boolean existsById(UUID id) {
    return byId.containsKey(id);
  }

  public Project save(Project project) {
    Instant now = Instant.now();
    if (project.getId() == null) {
      project.setId(UUID.randomUUID());
    }
    if (project.getCreatedAt() == null) {
      project.setCreatedAt(now);
    }
    project.setUpdatedAt(now);
    byId.put(project.getId(), project);
    return project;
  }

  public void deleteById(UUID id) {
    byId.remove(id);
  }
}
