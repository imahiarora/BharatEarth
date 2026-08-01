package com.bharatearth.location;

import com.bharatearth.common.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** Unified search across the twin's spatial hierarchy (regions, districts, cities). */
@RestController
@RequestMapping("/twin/locations")
@Tag(name = "Layers — Locations", description = "Cross-hierarchy location search")
public class LocationController {

  private static final int DEFAULT_LIMIT = 20;
  private static final int MAX_LIMIT = 100;

  private final LocationService locationService;

  public LocationController(LocationService locationService) {
    this.locationService = locationService;
  }

  @GetMapping("/search")
  @Operation(
      summary = "Search regions, districts and cities by name",
      description = "Case-insensitive substring match across all three tiers, merged into one result list.")
  public ApiResponse<List<LocationSearchResult>> search(
      @RequestParam String q, @RequestParam(required = false) Integer limit) {
    int effectiveLimit = limit == null ? DEFAULT_LIMIT : Math.min(limit, MAX_LIMIT);
    return ApiResponse.of(locationService.search(q, effectiveLimit));
  }
}
