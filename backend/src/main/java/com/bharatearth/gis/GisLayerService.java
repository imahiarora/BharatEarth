package com.bharatearth.gis;

import java.util.List;

/**
 * Source of the map's available layer catalog. {@link MockGisLayerServiceImpl} is the current,
 * explicitly-named implementation — swapping in a real GIS provider later means adding a new
 * implementation of this interface, not changing any caller.
 */
public interface GisLayerService {

  List<GisLayerResponse> listLayers();
}
