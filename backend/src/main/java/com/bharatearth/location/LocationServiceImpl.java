package com.bharatearth.location;

import com.bharatearth.city.CityStore;
import com.bharatearth.district.DistrictStore;
import com.bharatearth.location.LocationSearchResult.LocationType;
import com.bharatearth.region.RegionStore;
import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Service;

/**
 * Backs the map's search box: one query fans out to regions, districts and cities so the
 * frontend doesn't need three separate round-trips (and three separate empty-state/loading
 * states) just to answer "where is X".
 */
@Service
public class LocationServiceImpl implements LocationService {

  private final RegionStore regionStore;
  private final DistrictStore districtStore;
  private final CityStore cityStore;

  public LocationServiceImpl(RegionStore regionStore, DistrictStore districtStore, CityStore cityStore) {
    this.regionStore = regionStore;
    this.districtStore = districtStore;
    this.cityStore = cityStore;
  }

  @Override
  public List<LocationSearchResult> search(String query, int limit) {
    List<LocationSearchResult> results = new ArrayList<>();

    regionStore
        .findByNameContainingIgnoreCase(query)
        .forEach(
            r ->
                results.add(
                    new LocationSearchResult(
                        r.getId(), r.getName(), LocationType.REGION, r.getCentroidLat(), r.getCentroidLng(), r.getId())));

    districtStore
        .findByNameContainingIgnoreCase(query)
        .forEach(
            d ->
                results.add(
                    new LocationSearchResult(
                        d.getId(),
                        d.getName(),
                        LocationType.DISTRICT,
                        d.getCentroidLat(),
                        d.getCentroidLng(),
                        d.getRegionId())));

    cityStore
        .findByNameContainingIgnoreCase(query)
        .forEach(
            c ->
                results.add(
                    new LocationSearchResult(
                        c.getId(), c.getName(), LocationType.CITY, c.getLatitude(), c.getLongitude(), c.getRegionId())));

    return results.size() > limit ? results.subList(0, limit) : results;
  }
}
