package com.bharatearth.reports;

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

/** Read-only catalog of generated reports (sample content). */
@RestController
@RequestMapping("/reports")
@Tag(name = "Reports", description = "Generated report catalog")
public class ReportController {

  private final ReportService reportService;

  public ReportController(ReportService reportService) {
    this.reportService = reportService;
  }

  @GetMapping
  @Operation(summary = "List reports", description = "Optionally filter by regionId or type.")
  public ApiResponse<List<ReportSummaryResponse>> findAll(
      @RequestParam(required = false) UUID regionId, @RequestParam(required = false) ReportType type) {
    return ApiResponse.of(reportService.findAll(regionId, type));
  }

  @GetMapping("/{id}")
  @Operation(summary = "Get a report by id, including its full content sections")
  public ApiResponse<ReportDetailResponse> findById(@PathVariable UUID id) {
    return ApiResponse.of(reportService.findById(id));
  }
}
