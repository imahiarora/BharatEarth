package com.bharatearth.region;

import org.springframework.stereotype.Component;

/** Converts between the {@link Region} domain object and its API-facing DTOs. */
@Component
public class RegionMapper {

  public Region toEntity(RegionRequest request) {
    return Region.builder()
        .name(request.name())
        .code(request.code().toUpperCase())
        .type(request.type())
        .centroidLat(request.centroidLat())
        .centroidLng(request.centroidLng())
        .population(request.population())
        .areaSqKm(request.areaSqKm())
        .build();
  }

  public void applyUpdate(Region region, RegionRequest request) {
    region.setName(request.name());
    region.setCode(request.code().toUpperCase());
    region.setType(request.type());
    region.setCentroidLat(request.centroidLat());
    region.setCentroidLng(request.centroidLng());
    region.setPopulation(request.population());
    region.setAreaSqKm(request.areaSqKm());
  }

  public RegionResponse toResponse(Region region) {
    return new RegionResponse(
        region.getId(),
        region.getName(),
        region.getCode(),
        region.getType(),
        region.getCentroidLat(),
        region.getCentroidLng(),
        region.getPopulation(),
        region.getAreaSqKm(),
        region.getCreatedAt(),
        region.getUpdatedAt());
  }
}
