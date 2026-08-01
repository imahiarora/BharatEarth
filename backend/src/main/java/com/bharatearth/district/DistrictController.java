package com.bharatearth.district;

import com.bharatearth.common.exception.ResourceNotFoundException;
import com.bharatearth.common.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import java.util.UUID;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** Read-only district catalog (part of the Layers module). */
@RestController
@RequestMapping("/twin/districts")
@Tag(name = "Layers — Districts", description = "Digital twin districts")
public class DistrictController {

  private final DistrictStore districtStore;
  private final DistrictMapper districtMapper;

  public DistrictController(DistrictStore districtStore, DistrictMapper districtMapper) {
    this.districtStore = districtStore;
    this.districtMapper = districtMapper;
  }

  @GetMapping
  @Operation(summary = "List districts", description = "Optionally filter by regionId.")
  public ApiResponse<List<DistrictResponse>> findAll(@RequestParam(required = false) UUID regionId) {
    List<District> districts = regionId != null ? districtStore.findByRegionId(regionId) : districtStore.findAll();
    return ApiResponse.of(districts.stream().map(districtMapper::toResponse).toList());
  }

  @GetMapping("/{id}")
  @Operation(summary = "Get a district by id")
  public ApiResponse<DistrictResponse> findById(@PathVariable UUID id) {
    District district = districtStore.findById(id).orElseThrow(() -> new ResourceNotFoundException("District", id));
    return ApiResponse.of(districtMapper.toResponse(district));
  }
}
