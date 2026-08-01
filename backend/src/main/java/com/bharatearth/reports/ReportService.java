package com.bharatearth.reports;

import java.util.List;
import java.util.UUID;

public interface ReportService {

  List<ReportSummaryResponse> findAll(UUID regionId, ReportType type);

  ReportDetailResponse findById(UUID id);
}
