import { describe, expect, it } from "vitest";
import { INDIA_BOUNDS, PLANE_EXTENT, projectLatLngToPlane } from "@/twin/utils/geo";

describe("projectLatLngToPlane", () => {
  it("maps the center of the bounding box to the plane origin", () => {
    const centerLat = (INDIA_BOUNDS.minLat + INDIA_BOUNDS.maxLat) / 2;
    const centerLng = (INDIA_BOUNDS.minLng + INDIA_BOUNDS.maxLng) / 2;

    const { x, z } = projectLatLngToPlane(centerLat, centerLng);

    expect(x).toBeCloseTo(0, 5);
    expect(z).toBeCloseTo(0, 5);
  });

  it("maps the north-west corner to (-extent, -extent)", () => {
    const { x, z } = projectLatLngToPlane(INDIA_BOUNDS.maxLat, INDIA_BOUNDS.minLng);

    expect(x).toBeCloseTo(-PLANE_EXTENT, 5);
    expect(z).toBeCloseTo(-PLANE_EXTENT, 5);
  });

  it("maps the south-east corner to (extent, extent)", () => {
    const { x, z } = projectLatLngToPlane(INDIA_BOUNDS.minLat, INDIA_BOUNDS.maxLng);

    expect(x).toBeCloseTo(PLANE_EXTENT, 5);
    expect(z).toBeCloseTo(PLANE_EXTENT, 5);
  });

  it("places a point further north at a smaller Z than a point further south", () => {
    const north = projectLatLngToPlane(30, 78);
    const south = projectLatLngToPlane(10, 78);

    expect(north.z).toBeLessThan(south.z);
  });
});
