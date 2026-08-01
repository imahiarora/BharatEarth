package com.bharatearth.gis;

import com.bharatearth.gis.GisLayerResponse.GisLayerType;
import java.util.List;
import org.springframework.stereotype.Service;

/**
 * Returns a fixed, hand-authored catalog of layers rather than querying a real GIS/tile provider
 * — this platform doesn't have one wired up yet. Named {@code Mock*} deliberately, so it's
 * unambiguous at the call site (and in a code search) which implementation is in use; replacing
 * it with a provider-backed implementation of {@link GisLayerService} requires no change to
 * {@link GisLayerController} or the frontend contract.
 */
@Service
public class MockGisLayerServiceImpl implements GisLayerService {

  private static final List<GisLayerResponse> LAYERS =
      List.of(
          new GisLayerResponse(
              "admin-boundaries",
              "Administrative Boundaries",
              GisLayerType.ADMINISTRATIVE,
              "State, union territory, district and city markers, sourced live from the twin's own region/district/city APIs.",
              true,
              "internal-api"),
          new GisLayerResponse(
              "terrain",
              "Terrain",
              GisLayerType.TERRAIN,
              "Stylized procedural terrain surface for spatial context. Not sourced from real elevation data.",
              true,
              "procedural"),
          new GisLayerResponse(
              "satellite",
              "Satellite Imagery",
              GisLayerType.SATELLITE,
              "Reserved for a future satellite/imagery tile provider integration.",
              false,
              "unavailable"),
          new GisLayerResponse(
              "climate",
              "Climate Overlay",
              GisLayerType.CLIMATE,
              "Reserved for a future climate/weather data integration.",
              false,
              "unavailable"));

  @Override
  public List<GisLayerResponse> listLayers() {
    return LAYERS;
  }
}
