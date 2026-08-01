import { MapMarker } from "@/twin/components/MapMarker";
import { projectLatLngToPlane } from "@/twin/utils/geo";
import type { City } from "@/twin/types";

interface CityMarkersProps {
  cities: City[];
  selectedId: string | null;
  onSelect: (city: City) => void;
}

const TIER_HEIGHT: Record<City["tier"], number> = {
  METRO: 0.55,
  TIER_1: 0.42,
  TIER_2: 0.32,
  TIER_3: 0.24,
};

export function CityMarkers({ cities, selectedId, onSelect }: CityMarkersProps) {
  return (
    <group>
      {cities.map((city) => {
        const { x, z } = projectLatLngToPlane(city.latitude, city.longitude);

        return (
          <MapMarker
            key={city.id}
            position={[x, 0, z]}
            color={city.isStateCapital ? "#34d399" : "#8a97a8"}
            height={TIER_HEIGHT[city.tier]}
            radius={0.09}
            label={city.name}
            sublabel={city.isStateCapital ? "Capital" : city.tier.replace("_", " ")}
            isSelected={selectedId === city.id}
            onSelect={() => onSelect(city)}
          />
        );
      })}
    </group>
  );
}
