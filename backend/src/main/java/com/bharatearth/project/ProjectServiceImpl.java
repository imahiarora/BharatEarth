package com.bharatearth.project;

import com.bharatearth.common.exception.ResourceNotFoundException;
import com.bharatearth.district.DistrictStore;
import com.bharatearth.region.RegionStore;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;

/**
 * Project CRUD with two layers of validation: {@code @Valid} on {@link ProjectRequest} covers
 * per-field constraints (handled by {@code GlobalExceptionHandler} before this class is even
 * called), while this class enforces the cross-field business rules a single annotation can't
 * express — a project's parent region/district must exist, and its dates must be chronologically
 * sane.
 */
@Service
public class ProjectServiceImpl implements ProjectService {

  private final ProjectStore projectStore;
  private final RegionStore regionStore;
  private final DistrictStore districtStore;
  private final ProjectMapper projectMapper;

  public ProjectServiceImpl(
      ProjectStore projectStore, RegionStore regionStore, DistrictStore districtStore, ProjectMapper projectMapper) {
    this.projectStore = projectStore;
    this.regionStore = regionStore;
    this.districtStore = districtStore;
    this.projectMapper = projectMapper;
  }

  @Override
  public List<ProjectResponse> findAll() {
    return projectStore.findAll().stream().map(projectMapper::toResponse).toList();
  }

  @Override
  public List<ProjectResponse> findByRegion(UUID regionId) {
    return projectStore.findByRegionId(regionId).stream().map(projectMapper::toResponse).toList();
  }

  @Override
  public List<ProjectResponse> findByType(ProjectType type) {
    return projectStore.findByType(type).stream().map(projectMapper::toResponse).toList();
  }

  @Override
  public List<ProjectResponse> findByStatus(ProjectStatus status) {
    return projectStore.findByStatus(status).stream().map(projectMapper::toResponse).toList();
  }

  @Override
  public ProjectResponse findById(UUID id) {
    return projectMapper.toResponse(getProjectOrThrow(id));
  }

  @Override
  public ProjectResponse create(ProjectRequest request) {
    validate(request);
    Project saved = projectStore.save(projectMapper.toEntity(request));
    return projectMapper.toResponse(saved);
  }

  @Override
  public ProjectResponse update(UUID id, ProjectRequest request) {
    validate(request);
    Project project = getProjectOrThrow(id);
    projectMapper.applyUpdate(project, request);
    return projectMapper.toResponse(projectStore.save(project));
  }

  @Override
  public void delete(UUID id) {
    if (!projectStore.existsById(id)) {
      throw new ResourceNotFoundException("Project", id);
    }
    projectStore.deleteById(id);
  }

  private void validate(ProjectRequest request) {
    if (!regionStore.existsById(request.regionId())) {
      throw new ResourceNotFoundException("Region", request.regionId());
    }
    if (request.districtId() != null && !districtStore.existsById(request.districtId())) {
      throw new ResourceNotFoundException("District", request.districtId());
    }
    if (request.startDate() != null
        && request.estimatedCompletionDate() != null
        && request.estimatedCompletionDate().isBefore(request.startDate())) {
      throw new InvalidProjectDataException("estimatedCompletionDate cannot be before startDate");
    }
    if (request.status() == ProjectStatus.COMPLETED && request.progressPercent() != 100) {
      throw new InvalidProjectDataException("A COMPLETED project must have progressPercent = 100");
    }
  }

  private Project getProjectOrThrow(UUID id) {
    return projectStore.findById(id).orElseThrow(() -> new ResourceNotFoundException("Project", id));
  }
}
