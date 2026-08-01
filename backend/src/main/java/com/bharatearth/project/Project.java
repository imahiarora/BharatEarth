package com.bharatearth.project;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

/**
 * A planned or in-flight infrastructure project tracked by the Mission Planner — the twin's
 * decision-intelligence layer on top of the static region/district/city geography. Held in
 * memory — see {@link ProjectStore}.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
@ToString
public class Project {

  @EqualsAndHashCode.Include private UUID id;

  private String name;

  private ProjectType type;

  private ProjectStatus status;

  private UUID regionId;

  private UUID districtId;

  private String description;

  private Double latitude;

  private Double longitude;

  /** Approved budget, in INR crore (1 crore = 10,000,000 INR) — the standard unit for Indian public infrastructure figures. */
  private Double budgetInrCrore;

  @Builder.Default private Integer progressPercent = 0;

  private LocalDate startDate;

  private LocalDate estimatedCompletionDate;

  private Instant createdAt;

  private Instant updatedAt;
}
