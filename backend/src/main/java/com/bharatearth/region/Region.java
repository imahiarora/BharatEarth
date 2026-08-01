package com.bharatearth.region;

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
 * A single administrative region (state or union territory) tracked by the digital twin.
 * Regions are the top-level spatial unit that twin layers, projects and simulations are scoped
 * to. Held in memory — see {@link RegionStore}.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
@ToString
public class Region {

  @EqualsAndHashCode.Include private UUID id;

  private String name;

  /** Short, stable, human-assigned identifier, e.g. "MH" for Maharashtra. */
  private String code;

  private RegionType type;

  private Double centroidLat;

  private Double centroidLng;

  private Long population;

  private Double areaSqKm;

  private Instant createdAt;

  private Instant updatedAt;
}
