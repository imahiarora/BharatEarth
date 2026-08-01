package com.bharatearth.project;

import java.util.List;
import java.util.UUID;

public interface ProjectService {

  List<ProjectResponse> findAll();

  List<ProjectResponse> findByRegion(UUID regionId);

  List<ProjectResponse> findByType(ProjectType type);

  List<ProjectResponse> findByStatus(ProjectStatus status);

  ProjectResponse findById(UUID id);

  ProjectResponse create(ProjectRequest request);

  ProjectResponse update(UUID id, ProjectRequest request);

  void delete(UUID id);
}
