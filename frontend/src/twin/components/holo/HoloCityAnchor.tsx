import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { AnimatePresence } from "framer-motion";
import * as THREE from "three";
import { projectLatLngToPlane } from "@/twin/utils/geo";
import { GLOW_BLUE } from "@/twin/utils/theme";
import { HoloCityPanel } from "@/twin/components/holo/HoloCityPanel";
import { useTwinStore, useSimulationSceneStore } from "@/store";
import type { City } from "@/twin/types";

interface HoloCityAnchorProps {
  cities: City[];
}

/** Height (world units) the panel floats above ground for each city tier — taller skylines get a
 * taller anchor so the panel clears the tallest buildings in that cluster. */
const TIER_ANCHOR_HEIGHT: Record<City["tier"], number> = {
  METRO: 4.6,
  TIER_1: 3.4,
  TIER_2: 2.5,
  TIER_3: 1.9,
};

const beamColor = new THREE.Color(GLOW_BLUE);

/**
 * Mounted once inside the twin's `<Canvas>`. Resolves whichever city should currently be "in
 * focus" — a hovered building's city takes priority, falling back to a clicked region/city marker
 * selection — and smoothly glides a 3D anchor group toward that city's position every frame, so
 * the holographic panel drifts between cities like a HUD re-targeting rather than jumping. A thin
 * emissive tether beam + ground ring visually ground the floating panel to its city, in the spirit
 * of the Iron-Man HUD callouts this feature is modeled on.
 */
export function HoloCityAnchor({ cities }: HoloCityAnchorProps) {
  const hoveredCityId = useTwinStore((s) => s.hoveredCityId);
  const selectedCity = useTwinStore((s) => s.selectedCity);
  const reaction = useSimulationSceneStore((s) => s.current);

  const cityLookup = useMemo(() => new Map(cities.map((c) => [c.id, c])), [cities]);
  const targetCity = (hoveredCityId ? cityLookup.get(hoveredCityId) : undefined) ?? selectedCity ?? null;

  const groupRef = useRef<THREE.Group>(null);
  const initializedRef = useRef(false);
  const ringRef = useRef<THREE.Mesh>(null);

  const anchorHeight = targetCity ? TIER_ANCHOR_HEIGHT[targetCity.tier] : 0;

  const targetPosition = useMemo(() => {
    if (!targetCity) return null;
    const { x, z } = projectLatLngToPlane(targetCity.latitude, targetCity.longitude);
    return new THREE.Vector3(x, TIER_ANCHOR_HEIGHT[targetCity.tier], z);
  }, [targetCity]);

  useFrame(({ clock }) => {
    const group = groupRef.current;
    if (!group || !targetPosition) {
      initializedRef.current = false;
      return;
    }
    if (!initializedRef.current) {
      group.position.copy(targetPosition);
      initializedRef.current = true;
    } else {
      group.position.lerp(targetPosition, 0.12);
    }

    if (ringRef.current) {
      const pulse = 1 + Math.sin(clock.getElapsedTime() * 2) * 0.08;
      ringRef.current.scale.setScalar(pulse);
    }
  });

  if (!targetCity || !targetPosition) return null;

  return (
    <group ref={groupRef}>
      {/* Tether beam: connects the floating panel visually back down to its city on the ground. */}
      <mesh position={[0, -anchorHeight / 2, 0]}>
        <cylinderGeometry args={[0.008, 0.008, anchorHeight, 8]} />
        <meshBasicMaterial color={beamColor} transparent opacity={0.3} depthWrite={false} />
      </mesh>

      {/* Ground anchor ring, gently pulsing to read as an active telemetry link. */}
      <mesh ref={ringRef} position={[0, -anchorHeight + 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.5, 0.62, 40]} />
        <meshBasicMaterial color={beamColor} transparent opacity={0.4} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>

      <Html center distanceFactor={13}>
        <div className="pointer-events-none">
          <AnimatePresence mode="wait">
            <HoloCityPanel key={targetCity.id} city={targetCity} reaction={reaction} live={Boolean(hoveredCityId)} />
          </AnimatePresence>
        </div>
      </Html>
    </group>
  );
}
