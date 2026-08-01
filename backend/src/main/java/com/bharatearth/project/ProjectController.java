package com.bharatearth.project;

import com.bharatearth.common.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

/**
 * CRUD for infrastructure projects — the Mission Planner's backing API. Reads are public; writes
 * require {@code ROLE_ADMIN} (covered by the generic {@code /twin/**} rule in {@code SecurityConfig}).
 */
@RestController
@RequestMapping("/twin/projects")
@Tag(name = "Mission Planner", description = "Infrastructure project planning and tracking")
public class ProjectController {

  private final ProjectService projectService;

  public ProjectController(ProjectService projectService) {
    this.projectService = projectService;
  }

  @GetMapping
  @Operation(
      summary = "List projects",
      description = "Optionally filter by exactly one of regionId, type or status. If more than one is"
          + " supplied, regionId takes priority, then type, then status.")
  public ApiResponse<List<ProjectResponse>> findAll(
      @RequestParam(required = false) UUID regionId,
      @RequestParam(required = false) ProjectType type,
      @RequestParam(required = false) ProjectStatus status) {
    if (regionId != null) {
      return ApiResponse.of(projectService.findByRegion(regionId));
    }
    if (type != null) {
      return ApiResponse.of(projectService.findByType(type));
    }
    if (status != null) {
      return ApiResponse.of(projectService.findByStatus(status));
    }
    return ApiResponse.of(projectService.findAll());
  }

  @GetMapping("/{id}")
  @Operation(summary = "Get a project by id")
  public ApiResponse<ProjectResponse> findById(@PathVariable UUID id) {
    return ApiResponse.of(projectService.findById(id));
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  @SecurityRequirement(name = "bearerAuth")
  @Operation(summary = "Create a project", description = "Requires the ADMIN role.")
  public ResponseEntity<ApiResponse<ProjectResponse>> create(@Valid @RequestBody ProjectRequest request) {
    ProjectResponse created = projectService.create(request);
    URI location =
        ServletUriComponentsBuilder.fromCurrentRequest().path("/{id}").buildAndExpand(created.id()).toUri();
    return ResponseEntity.created(location).body(ApiResponse.of(created));
  }

  @PutMapping("/{id}")
  @SecurityRequirement(name = "bearerAuth")
  @Operation(summary = "Update a project", description = "Requires the ADMIN role.")
  public ApiResponse<ProjectResponse> update(@PathVariable UUID id, @Valid @RequestBody ProjectRequest request) {
    return ApiResponse.of(projectService.update(id, request));
  }

  @DeleteMapping("/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  @SecurityRequirement(name = "bearerAuth")
  @Operation(summary = "Delete a project", description = "Requires the ADMIN role.")
  public void delete(@PathVariable UUID id) {
    projectService.delete(id);
  }
}
