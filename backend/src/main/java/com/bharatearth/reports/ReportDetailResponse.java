package com.bharatearth.reports;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record ReportDetailResponse(
    UUID id,
    String title,
    ReportType type,
    UUID regionId,
    String regionName,
    String summary,
    Instant generatedAt,
    List<ReportSection> content) {}
