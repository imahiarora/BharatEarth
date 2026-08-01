package com.bharatearth.city;

import org.springframework.stereotype.Component;

@Component
public class CityMapper {

  public CityResponse toResponse(City city) {
    return new CityResponse(
        city.getId(),
        city.getName(),
        city.getRegionId(),
        city.getDistrictId(),
        city.getLatitude(),
        city.getLongitude(),
        city.getTier(),
        city.isStateCapital(),
        city.getPopulation(),
        city.getElevationMeters(),
        city.getCreatedAt(),
        city.getUpdatedAt());
  }
}
