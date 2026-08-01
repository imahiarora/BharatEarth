package com.bharatearth.region;

import com.bharatearth.common.exception.ResourceConflictException;
import com.bharatearth.common.exception.ResourceNotFoundException;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;

@Service
public class RegionServiceImpl implements RegionService {

  private final RegionStore regionStore;
  private final RegionMapper regionMapper;

  public RegionServiceImpl(RegionStore regionStore, RegionMapper regionMapper) {
    this.regionStore = regionStore;
    this.regionMapper = regionMapper;
  }

  @Override
  public List<RegionResponse> findAll() {
    return regionStore.findAll().stream().map(regionMapper::toResponse).toList();
  }

  @Override
  public RegionResponse findById(UUID id) {
    return regionMapper.toResponse(getRegionOrThrow(id));
  }

  @Override
  public RegionResponse create(RegionRequest request) {
    if (regionStore.existsByCodeIgnoreCase(request.code())) {
      throw new ResourceConflictException("A region with code '%s' already exists".formatted(request.code()));
    }
    Region saved = regionStore.save(regionMapper.toEntity(request));
    return regionMapper.toResponse(saved);
  }

  @Override
  public RegionResponse update(UUID id, RegionRequest request) {
    Region region = getRegionOrThrow(id);

    boolean codeTakenByAnotherRegion =
        !region.getCode().equalsIgnoreCase(request.code()) && regionStore.existsByCodeIgnoreCase(request.code());
    if (codeTakenByAnotherRegion) {
      throw new ResourceConflictException("A region with code '%s' already exists".formatted(request.code()));
    }

    regionMapper.applyUpdate(region, request);
    return regionMapper.toResponse(regionStore.save(region));
  }

  @Override
  public void delete(UUID id) {
    if (!regionStore.existsById(id)) {
      throw new ResourceNotFoundException("Region", id);
    }
    regionStore.deleteById(id);
  }

  private Region getRegionOrThrow(UUID id) {
    return regionStore.findById(id).orElseThrow(() -> new ResourceNotFoundException("Region", id));
  }
}
