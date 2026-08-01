import { MapMarker } from "@/twin/components/MapMarker";
import { projectLatLngToPlane } from "@/twin/utils/geo";
import type { Region } from "@/twin/types";

interface RegionMarkersProps {
  regions: Region[];
  selectedId: string | null;
  onSelect: (region: Region) => void;
}

export function RegionMarkers({ regions, selectedId, onSelect }: RegionMarkersProps) {
  return (
    <group>
      {regions.map((region) => {
        const { x, z } = projectLatLngToPlane(region.centroidLat, region.centroidLng);
        const color = region.type === "STATE" ? "#ff8c3b" : "#3dd6f5";

        return (
          <MapMarker
            key={region.id}
            position={[x, 0, z]}
            color={color}
            height={0.9}
            radius={0.16}
            label={region.name}
            sublabel={region.code}
            isSelected={selectedId === region.id}
            onSelect={() => onSelect(region)}
          />
        );
      })}
    </group>
  );
}
