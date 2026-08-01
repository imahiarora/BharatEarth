package com.bharatearth.simulation;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record InterventionEntryDto(
    @NotNull InterventionType type,
    @NotNull @DecimalMin("0.0") @DecimalMax("100.0") Double intensity,
    @NotNull @Min(0) Integer startMonth,
    @NotNull @Min(1) Integer durationMonths,
    @Size(max = 120) String label) {

  public static InterventionEntryDto from(InterventionEntry entry) {
    return new InterventionEntryDto(
        entry.getType(), entry.getIntensity(), entry.getStartMonth(), entry.getDurationMonths(), entry.getLabel());
  }

  public InterventionEntry toEntity() {
    return InterventionEntry.builder()
        .type(type())
        .intensity(intensity())
        .startMonth(startMonth())
        .durationMonths(durationMonths())
        .label(label())
        .build();
  }
}
