package com.bharatearth.system;

import com.bharatearth.common.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.time.Instant;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Platform health/status. This backend is fully in-memory (no external database or cache), so
 * {@code databaseReachable}/{@code cacheReachable} are always {@code true} — there is nothing
 * external that could be unreachable.
 */
@RestController
@Tag(name = "System", description = "Health and status probes")
public class SystemController {

  private static final String VERSION = "0.1.0";

  @GetMapping("/health")
  @Operation(summary = "Liveness probe", description = "Always returns 200 while the process is up.")
  public ApiResponse<Map<String, String>> health() {
    return ApiResponse.of(Map.of("status", "UP"));
  }

  @GetMapping("/system/health")
  @Operation(summary = "Liveness probe (frontend-facing path)")
  public ApiResponse<Map<String, String>> systemHealth() {
    return ApiResponse.of(Map.of("status", "UP"));
  }

  @GetMapping("/system/status")
  @Operation(summary = "Platform status", description = "Mirrors the frontend's SystemStatusPayload contract.")
  public ApiResponse<SystemStatusResponse> systemStatus() {
    return ApiResponse.of(
        new SystemStatusResponse(SystemStatusResponse.Status.ONLINE, true, true, VERSION, Instant.now()));
  }
}
