package com.bharatearth.reports;

import java.time.Instant;
import java.util.UUID;

public record ReportSummaryResponse(
    UUID id, String title, ReportType type, UUID regionId, String regionName, String summary, Instant generatedAt) {}
