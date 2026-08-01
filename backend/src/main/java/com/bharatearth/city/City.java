package com.bharatearth.city;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.time.Instant;
import java.util.UUID;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

/** A city within a {@code Region}/{@code District}. Held in memory — see {@link CityStore}. */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
@ToString
public class City {

  @EqualsAndHashCode.Include private UUID id;

  private String name;

  private UUID regionId;

  private UUID districtId;

  private Double latitude;

  private Double longitude;

  private CityTier tier;

  /**
   * Explicit {@code @JsonProperty} because Lombok's {@code isStateCapital()} getter would
   * otherwise make Jackson infer the JSON property name "stateCapital" (stripping the leading
   * "is" a second time) — this keeps it exactly "isStateCapital", matching the frontend's
   * {@code City.isStateCapital} field.
   */
  @JsonProperty("isStateCapital")
  private boolean isStateCapital;

  private Long population;

  private Integer elevationMeters;

  private Instant createdAt;

  private Instant updatedAt;
}
