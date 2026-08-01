package com.bharatearth.reports;

import com.bharatearth.common.exception.ResourceNotFoundException;
import com.bharatearth.region.Region;
import com.bharatearth.region.RegionStore;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;

@Service
public class ReportServiceImpl implements ReportService {

  private final ReportStore reportStore;
  private final RegionStore regionStore;

  public ReportServiceImpl(ReportStore reportStore, RegionStore regionStore) {
    this.reportStore = reportStore;
    this.regionStore = regionStore;
  }

  @Override
  public List<ReportSummaryResponse> findAll(UUID regionId, ReportType type) {
    List<Report> reports;
    if (regionId != null) {
      reports = reportStore.findByRegionId(regionId);
    } else if (type != null) {
      reports = reportStore.findByType(type);
    } else {
      reports = reportStore.findAll();
    }
    return reports.stream().map(this::toSummary).toList();
  }

  @Override
  public ReportDetailResponse findById(UUID id) {
    Report report = reportStore.findById(id).orElseThrow(() -> new ResourceNotFoundException("Report", id));
    return new ReportDetailResponse(
        report.getId(),
        report.getTitle(),
        report.getType(),
        report.getRegionId(),
        regionName(report.getRegionId()),
        report.getSummary(),
        report.getGeneratedAt(),
        report.getContent());
  }

  private ReportSummaryResponse toSummary(Report report) {
    return new ReportSummaryResponse(
        report.getId(),
        report.getTitle(),
        report.getType(),
        report.getRegionId(),
        regionName(report.getRegionId()),
        report.getSummary(),
        report.getGeneratedAt());
  }

  private String regionName(UUID regionId) {
    if (regionId == null) {
      return null;
    }
    return regionStore.findById(regionId).map(Region::getName).orElse(null);
  }
}
