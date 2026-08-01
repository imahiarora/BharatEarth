import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { projectLatLngToPlane } from "@/twin/utils/geo";
import { CITY_ROAD_RADIUS } from "@/twin/utils/network";
import { SOLAR_PANEL, SOLAR_GLINT, TURBINE_BODY, TURBINE_BLADE } from "@/twin/utils/theme";
import type { ReactionLevels } from "@/twin/utils/simulationReaction";
import type { City } from "@/twin/types";

const PANEL_ROWS = 4;
const PANEL_COLS = 6;
const PANEL_SPACING = 0.16;
const TURBINE_COUNT = 3;
const BASE_SPIN_SPEED = 0.6; // rad/s at energy = 0
const MAX_SPIN_SPEED = 4.5; // rad/s at energy = 1

interface EnergyInfrastructureProps {
  cities: City[];
  reactionRef: React.MutableRefObject<ReactionLevels>;
}

/**
 * A small, fixed-size solar farm + wind turbine cluster placed near a couple of major cities —
 * always gently active (panels glint, blades turn) so the city reads as "alive" even before any
 * scenario has run, ramping up visibly once an Energy-leaning simulation result comes in.
 */
export function EnergyInfrastructure({ cities, reactionRef }: EnergyInfrastructureProps) {
  const { solarOrigin, turbineSpots } = useMemo(() => {
    const major = cities.filter((c) => c.tier === "METRO" || c.isStateCapital);
    const anchor = major[0] ?? cities[0];
    if (!anchor) return { solarOrigin: null, turbineSpots: [] as [number, number][] };

    const { x, z } = projectLatLngToPlane(anchor.latitude, anchor.longitude);
    const r = CITY_ROAD_RADIUS * 1.4;
    const solarOrigin: [number, number] = [x - r, z + r * 0.6];

    const turbineSpots: [number, number][] = [];
    for (let i = 0; i < TURBINE_COUNT; i++) {
      const angle = (i / TURBINE_COUNT) * Math.PI * 2 + 0.6;
      turbineSpots.push([x + Math.cos(angle) * r * 1.15, z + Math.sin(angle) * r * 1.15]);
    }

    return { solarOrigin, turbineSpots };
  }, [cities]);

  const panelMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const bladeRefs = useRef<(THREE.Group | null)[]>([]);

  useFrame((_, delta) => {
    const energy = reactionRef.current.energy;

    if (panelMatRef.current) {
      panelMatRef.current.emissiveIntensity = 0.25 + energy * 1.4;
    }

    const speed = BASE_SPIN_SPEED + energy * (MAX_SPIN_SPEED - BASE_SPIN_SPEED);
    for (const blade of bladeRefs.current) {
      if (blade) blade.rotation.z += speed * delta;
    }
  });

  const panelInstances = useMemo(() => {
    const list: [number, number][] = [];
    for (let r = 0; r < PANEL_ROWS; r++) {
      for (let c = 0; c < PANEL_COLS; c++) {
        list.push([r * PANEL_SPACING, c * PANEL_SPACING]);
      }
    }
    return list;
  }, []);

  const panelRef = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const mesh = panelRef.current;
    if (!mesh || !solarOrigin) return;
    const matrix = new THREE.Matrix4();
    panelInstances.forEach(([dx, dz], i) => {
      matrix.compose(
        new THREE.Vector3(solarOrigin[0] + dx, 0.08, solarOrigin[1] + dz),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.35, 0, 0)),
        new THREE.Vector3(1, 1, 1),
      );
      mesh.setMatrixAt(i, matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [solarOrigin, panelInstances]);

  if (!solarOrigin) return null;

  return (
    <group>
      <instancedMesh ref={panelRef} args={[undefined, undefined, panelInstances.length]} castShadow receiveShadow>
        <boxGeometry args={[0.14, 0.01, 0.09]} />
        <meshStandardMaterial
          ref={panelMatRef}
          color={SOLAR_PANEL}
          emissive={SOLAR_GLINT}
          emissiveIntensity={0.25}
          roughness={0.25}
          metalness={0.6}
        />
      </instancedMesh>

      {turbineSpots.map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 0.35, 0]} castShadow>
            <cylinderGeometry args={[0.012, 0.02, 0.7, 8]} />
            <meshStandardMaterial color={TURBINE_BODY} roughness={0.5} metalness={0.4} />
          </mesh>
          <group
            ref={(g) => {
              bladeRefs.current[i] = g;
            }}
            position={[0, 0.7, 0.04]}
          >
            {[0, 1, 2].map((b) => (
              <mesh key={b} position={[0, 0.11, 0]} rotation={[0, 0, (b * Math.PI * 2) / 3]} castShadow>
                <boxGeometry args={[0.012, 0.22, 0.008]} />
                <meshStandardMaterial color={TURBINE_BLADE} roughness={0.4} metalness={0.2} />
              </mesh>
            ))}
          </group>
        </group>
      ))}
    </group>
  );
}
