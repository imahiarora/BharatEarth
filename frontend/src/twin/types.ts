export type RegionType = "STATE" | "UNION_TERRITORY";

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

export type CityTier = "METRO" | "TIER_1" | "TIER_2" | "TIER_3";

export interface City {
  id: string;
  name: string;
  regionId: string;
  districtId: string;
  latitude: number;
  longitude: number;
  tier: CityTier;
  isStateCapital: boolean;
  population: number | null;
  elevationMeters: number | null;
  createdAt: string;
  updatedAt: string;
}

export type GisLayerType = "ADMINISTRATIVE" | "TERRAIN" | "SATELLITE" | "CLIMATE";

export interface GisLayer {
  id: string;
  name: string;
  type: GisLayerType;
  description: string;
  enabledByDefault: boolean;
  sourceKind: string;
}
