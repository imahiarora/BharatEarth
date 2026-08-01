package com.bharatearth.simulation;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

/**
 * One configured lever within a {@link Scenario}: which intervention, how intensely applied
 * (0-100), and when it ramps in ({@code startMonth} to {@code startMonth + durationMonths}).
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@ToString
public class InterventionEntry {

  private InterventionType type;

  private Double intensity;

  private Integer startMonth;

  private Integer durationMonths;

  private String label;
}
