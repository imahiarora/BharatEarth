package com.bharatearth.district;

import java.time.Instant;
import java.util.UUID;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

/** A district within a {@code Region}. Held in memory — see {@link DistrictStore}. */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
@ToString
public class District {

  @EqualsAndHashCode.Include private UUID id;

  private String name;

  private UUID regionId;

  private Double centroidLat;

  private Double centroidLng;

  private Long population;

  private Instant createdAt;

  private Instant updatedAt;
}
