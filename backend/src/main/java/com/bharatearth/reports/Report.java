package com.bharatearth.reports;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

/** A generated report, held in memory — see {@link ReportStore}. {@code regionId} is null for cross-region reports. */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
@ToString
public class Report {

  @EqualsAndHashCode.Include private UUID id;

  private String title;

  private ReportType type;

  private UUID regionId;

  private String summary;

  private Instant generatedAt;

  private List<ReportSection> content;
}
