package com.bharatearth.simulation;

import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Component;

@Component
public class ScenarioMapper {

  public Scenario toEntity(ScenarioRequest request) {
    return Scenario.builder()
        .name(request.name())
        .regionId(request.regionId())
        .description(request.description())
        .durationMonths(request.durationMonths())
        .budgetCapInrCrore(request.budgetCapInrCrore())
        .interventions(toEntries(request.interventions()))
        .build();
  }

  public void applyUpdate(Scenario scenario, ScenarioRequest request) {
    scenario.setName(request.name());
    scenario.setRegionId(request.regionId());
    scenario.setDescription(request.description());
    scenario.setDurationMonths(request.durationMonths());
    scenario.setBudgetCapInrCrore(request.budgetCapInrCrore());
    scenario.getInterventions().clear();
    scenario.getInterventions().addAll(toEntries(request.interventions()));
  }

  public ScenarioResponse toResponse(Scenario scenario) {
    List<InterventionEntryDto> interventionDtos =
        scenario.getInterventions().stream().map(InterventionEntryDto::from).toList();
    return new ScenarioResponse(
        scenario.getId(),
        scenario.getName(),
        scenario.getRegionId(),
        scenario.getDescription(),
        scenario.getDurationMonths(),
        scenario.getBudgetCapInrCrore(),
        interventionDtos,
        scenario.getCreatedAt(),
        scenario.getUpdatedAt());
  }

  private List<InterventionEntry> toEntries(List<InterventionEntryDto> dtos) {
    return dtos == null ? new ArrayList<>() : new ArrayList<>(dtos.stream().map(InterventionEntryDto::toEntity).toList());
  }
}
