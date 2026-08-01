package com.bharatearth.city;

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

/** Read-only city catalog (part of the Layers module). */
@RestController
@RequestMapping("/twin/cities")
@Tag(name = "Layers — Cities", description = "Digital twin cities")
public class CityController {

  private final CityStore cityStore;
  private final CityMapper cityMapper;

  public CityController(CityStore cityStore, CityMapper cityMapper) {
    this.cityStore = cityStore;
    this.cityMapper = cityMapper;
  }

  @GetMapping
  @Operation(summary = "List cities", description = "Optionally filter by regionId or districtId.")
  public ApiResponse<List<CityResponse>> findAll(
      @RequestParam(required = false) UUID regionId, @RequestParam(required = false) UUID districtId) {
    List<City> cities;
    if (districtId != null) {
      cities = cityStore.findByDistrictId(districtId);
    } else if (regionId != null) {
      cities = cityStore.findByRegionId(regionId);
    } else {
      cities = cityStore.findAll();
    }
    return ApiResponse.of(cities.stream().map(cityMapper::toResponse).toList());
  }

  @GetMapping("/{id}")
  @Operation(summary = "Get a city by id")
  public ApiResponse<CityResponse> findById(@PathVariable UUID id) {
    City city = cityStore.findById(id).orElseThrow(() -> new ResourceNotFoundException("City", id));
    return ApiResponse.of(cityMapper.toResponse(city));
  }
}
