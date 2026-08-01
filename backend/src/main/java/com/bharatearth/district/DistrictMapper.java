package com.bharatearth.district;

import org.springframework.stereotype.Component;

@Component
public class DistrictMapper {

  public DistrictResponse toResponse(District district) {
    return new DistrictResponse(
        district.getId(),
        district.getName(),
        district.getRegionId(),
        district.getCentroidLat(),
        district.getCentroidLng(),
        district.getPopulation(),
        district.getCreatedAt(),
        district.getUpdatedAt());
  }
}
