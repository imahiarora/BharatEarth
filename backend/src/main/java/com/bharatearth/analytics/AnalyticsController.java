package com.bharatearth.analytics;

import com.bharatearth.common.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.UUID;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Read-only rollups over the twin's regions, projects and simulation activity. */
@RestController
@RequestMapping("/analytics")
@Tag(name = "Analytics", description = "Platform and per-region analytics")
public class AnalyticsController {

  private final AnalyticsService analyticsService;

  public AnalyticsController(AnalyticsService analyticsService) {
    this.analyticsService = analyticsService;
  }

  @GetMapping("/overview")
  @Operation(summary = "Platform-wide totals and breakdowns")
  public ApiResponse<AnalyticsOverviewResponse> overview() {
    return ApiResponse.of(analyticsService.overview());
  }

  @GetMapping("/regions/{regionId}")
  @Operation(summary = "Per-region rollup", description = "Project, city and simulation activity for a single region.")
  public ApiResponse<RegionAnalyticsResponse> regionAnalytics(@PathVariable UUID regionId) {
    return ApiResponse.of(analyticsService.regionAnalytics(regionId));
  }
}
