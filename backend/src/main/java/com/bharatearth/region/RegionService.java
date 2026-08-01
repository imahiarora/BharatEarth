package com.bharatearth.region;

import java.util.List;
import java.util.UUID;

/** Business operations for managing twin regions. */
public interface RegionService {

  List<RegionResponse> findAll();

  RegionResponse findById(UUID id);

  RegionResponse create(RegionRequest request);

  RegionResponse update(UUID id, RegionRequest request);

  void delete(UUID id);
}
