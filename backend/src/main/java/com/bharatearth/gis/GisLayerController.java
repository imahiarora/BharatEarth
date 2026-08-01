package com.bharatearth.gis;

import com.bharatearth.common.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Exposes the map's available layer catalog. Path matches the frontend's existing {@code endpoints.twin.layers}. */
@RestController
@RequestMapping("/twin/layers")
@Tag(name = "Layers — GIS Layers", description = "Togglable map layer catalog (currently a mock/static catalog)")
public class GisLayerController {

  private final GisLayerService gisLayerService;

  public GisLayerController(GisLayerService gisLayerService) {
    this.gisLayerService = gisLayerService;
  }

  @GetMapping
  @Operation(summary = "List available map layers")
  public ApiResponse<List<GisLayerResponse>> listLayers() {
    return ApiResponse.of(gisLayerService.listLayers());
  }
}
