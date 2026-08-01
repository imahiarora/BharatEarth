package com.bharatearth.simulation;

import java.time.Instant;
import java.util.UUID;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

/**
 * A stored snapshot of one {@link SimulationEngine} run. Kept intentionally simple — the full
 * result (timeline + summary) is stored as JSON rather than modeled relationally, since history
 * entries are written once and read as a whole; there's no need to query into individual months.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
@ToString(exclude = "resultJson")
public class SimulationHistory {

  @EqualsAndHashCode.Include private UUID id;

  private UUID scenarioId;

  private UUID regionId;

  private String scenarioName;

  private Integer durationMonths;

  private String resultJson;

  private Instant ranAt;
}
