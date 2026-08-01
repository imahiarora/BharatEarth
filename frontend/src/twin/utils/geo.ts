/**
 * India's approximate geographic bounding box (mainland + islands), in degrees.
 * Used to linearly project real lat/lng coordinates onto the twin's flat X-Z plane.
 * This is a simplified equirectangular projection appropriate for a country-scale,
 * flat mission-control map — it is not intended to be geodetically precise.
 */
export const INDIA_BOUNDS = {
  minLat: 6.0,
  maxLat: 37.6,
  minLng: 68.0,
  maxLng: 97.5,
} as const;

/** Half-width/half-depth of the plane the projected coordinates are mapped onto. */
export const PLANE_EXTENT = 22;

export interface PlanePosition {
  x: number;
  z: number;
}

/**
 * Projects a real (lat, lng) pair onto the X-Z plane, centered at the origin. North maps to
 * -Z (so the map reads with north "into the screen" by default, matching the initial camera
 * framing), east maps to +X.
 */
export function projectLatLngToPlane(lat: number, lng: number): PlanePosition {
  const { minLat, maxLat, minLng, maxLng } = INDIA_BOUNDS;

  const normalizedLng = (lng - minLng) / (maxLng - minLng);
  const normalizedLat = (lat - minLat) / (maxLat - minLat);

  const x = (normalizedLng - 0.5) * 2 * PLANE_EXTENT;
  const z = (0.5 - normalizedLat) * 2 * PLANE_EXTENT;

  return { x, z };
}
