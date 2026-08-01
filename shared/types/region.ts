/**
 * Mirrors `com.bharatearth.region.RegionType` on the backend.
 */
export type RegionType = "STATE" | "UNION_TERRITORY";

/**
 * Mirrors `com.bharatearth.region.RegionResponse`. This is the read-facing
 * shape returned by `GET /api/v1/twin/regions` and `GET /api/v1/twin/regions/:id`.
 */
export interface Region {
  id: string;
  name: string;
  code: string;
  type: RegionType;
  centroidLat: number;
  centroidLng: number;
  population: number | null;
  areaSqKm: number | null;
  createdAt: string;
  updatedAt: string;
}

/**
 * Mirrors `com.bharatearth.region.RegionRequest`. Used as the request body for
 * `POST /api/v1/twin/regions` and `PUT /api/v1/twin/regions/:id`.
 */
export interface RegionInput {
  name: string;
  code: string;
  type: RegionType;
  centroidLat: number;
  centroidLng: number;
  population?: number;
  areaSqKm?: number;
}
