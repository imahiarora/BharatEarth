package com.bharatearth.region;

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
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

/**
 * CRUD for the digital twin's administrative regions (part of the Layers module). Path mirrors
 * the frontend's {@code endpoints.twin.regions} contract ({@code /twin/regions}).
 */
@RestController
@RequestMapping("/twin/regions")
@Tag(name = "Layers — Regions", description = "Digital twin administrative regions")
public class RegionController {

  private final RegionService regionService;

  public RegionController(RegionService regionService) {
    this.regionService = regionService;
  }

  @GetMapping
  @Operation(summary = "List all regions")
  public ApiResponse<List<RegionResponse>> findAll() {
    return ApiResponse.of(regionService.findAll());
  }

  @GetMapping("/{id}")
  @Operation(summary = "Get a region by id")
  public ApiResponse<RegionResponse> findById(@PathVariable UUID id) {
    return ApiResponse.of(regionService.findById(id));
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  @SecurityRequirement(name = "bearerAuth")
  @Operation(summary = "Create a region", description = "Requires the ADMIN role.")
  public ResponseEntity<ApiResponse<RegionResponse>> create(@Valid @RequestBody RegionRequest request) {
    RegionResponse created = regionService.create(request);
    URI location =
        ServletUriComponentsBuilder.fromCurrentRequest().path("/{id}").buildAndExpand(created.id()).toUri();
    return ResponseEntity.created(location).body(ApiResponse.of(created));
  }

  @PutMapping("/{id}")
  @SecurityRequirement(name = "bearerAuth")
  @Operation(summary = "Update a region", description = "Requires the ADMIN role.")
  public ApiResponse<RegionResponse> update(@PathVariable UUID id, @Valid @RequestBody RegionRequest request) {
    return ApiResponse.of(regionService.update(id, request));
  }

  @DeleteMapping("/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  @SecurityRequirement(name = "bearerAuth")
  @Operation(summary = "Delete a region", description = "Requires the ADMIN role.")
  public void delete(@PathVariable UUID id) {
    regionService.delete(id);
  }
}
