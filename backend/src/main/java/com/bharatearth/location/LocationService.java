package com.bharatearth.location;

import java.util.List;

public interface LocationService {

  /** Searches regions, districts and cities by name (case-insensitive, substring match). */
  List<LocationSearchResult> search(String query, int limit);
}
