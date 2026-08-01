package com.bharatearth.simulation;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.UUID;

public record ScenarioRequest(
    @NotNull @Size(min = 2, max = 160) String name,
    @NotNull UUID regionId,
    @Size(max = 2000) String description,
    @NotNull @Min(1) @Max(240) Integer durationMonths,
    @Positive Double budgetCapInrCrore,
    @Valid @Size(max = 20) List<InterventionEntryDto> interventions) {}
