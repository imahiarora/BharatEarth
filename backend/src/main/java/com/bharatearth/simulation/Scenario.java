package com.bharatearth.simulation;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

/**
 * A named, reusable simulation configuration: a region, a time horizon, and the set of
 * interventions to apply. Running a scenario ({@code SimulationEngine}) does not mutate it —
 * the same scenario can be run repeatedly and will always produce the same result. Held in
 * memory — see {@link ScenarioStore}.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
@ToString
public class Scenario {

  @EqualsAndHashCode.Include private UUID id;

  private String name;

  private UUID regionId;

  private String description;

  private Integer durationMonths;

  private Double budgetCapInrCrore;

  @Builder.Default private List<InterventionEntry> interventions = new ArrayList<>();

  private Instant createdAt;

  private Instant updatedAt;
}
