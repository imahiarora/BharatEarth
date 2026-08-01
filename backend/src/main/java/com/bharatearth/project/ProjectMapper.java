package com.bharatearth.project;

import org.springframework.stereotype.Component;

@Component
public class ProjectMapper {

  public Project toEntity(ProjectRequest request) {
    return Project.builder()
        .name(request.name())
        .type(request.type())
        .status(request.status())
        .regionId(request.regionId())
        .districtId(request.districtId())
        .description(request.description())
        .latitude(request.latitude())
        .longitude(request.longitude())
        .budgetInrCrore(request.budgetInrCrore())
        .progressPercent(request.progressPercent())
        .startDate(request.startDate())
        .estimatedCompletionDate(request.estimatedCompletionDate())
        .build();
  }

  public void applyUpdate(Project project, ProjectRequest request) {
    project.setName(request.name());
    project.setType(request.type());
    project.setStatus(request.status());
    project.setRegionId(request.regionId());
    project.setDistrictId(request.districtId());
    project.setDescription(request.description());
    project.setLatitude(request.latitude());
    project.setLongitude(request.longitude());
    project.setBudgetInrCrore(request.budgetInrCrore());
    project.setProgressPercent(request.progressPercent());
    project.setStartDate(request.startDate());
    project.setEstimatedCompletionDate(request.estimatedCompletionDate());
  }

  public ProjectResponse toResponse(Project project) {
    return new ProjectResponse(
        project.getId(),
        project.getName(),
        project.getType(),
        project.getStatus(),
        project.getRegionId(),
        project.getDistrictId(),
        project.getDescription(),
        project.getLatitude(),
        project.getLongitude(),
        project.getBudgetInrCrore(),
        project.getProgressPercent(),
        project.getStartDate(),
        project.getEstimatedCompletionDate(),
        project.getCreatedAt(),
        project.getUpdatedAt());
  }
}
