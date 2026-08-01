import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { buildLocalRoads } from "@/twin/utils/network";
import { PILLAR_CONCRETE, STREETLIGHT_GLOW } from "@/twin/utils/theme";
import type { City } from "@/twin/types";

const SPACING = 0.35;
const POLE_HEIGHT = 0.16;

interface StreetFurnitureProps {
  cities: City[];
}

/** Street lights spaced along every city's local road grid. Purely emissive lamp heads (no real
 * per-lamp `PointLight` — hundreds of dynamic lights would wreck the shadow/perf budget); the
 * scene's `Bloom` pass is what makes them read as glowing after dark. */
export function StreetFurniture({ cities }: StreetFurnitureProps) {
  const positions = useMemo(() => {
    const curves = buildLocalRoads(cities);
    const points: THREE.Vector3[] = [];
    for (const curve of curves) {
      const length = curve.getLength();
      const count = Math.max(2, Math.round(length / SPACING));
      for (let i = 0; i < count; i++) {
        const t = i / count;
        points.push(curve.getPointAt(t));
      }
    }
    return points;
  }, [cities]);

  const poleRef = useRef<THREE.InstancedMesh>(null);
  const lampRef = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const pole = poleRef.current;
    const lamp = lampRef.current;
    if (!pole || !lamp) return;
    const matrix = new THREE.Matrix4();

    positions.forEach((p, i) => {
      // Base at the road surface's own height (`p.y`, from `buildLocalRoads`), not a hardcoded 0 —
      // otherwise poles plant at ground level and get swallowed by `TerrainMesh`'s animated bumps.
      matrix.compose(
        new THREE.Vector3(p.x, p.y + POLE_HEIGHT / 2, p.z),
        new THREE.Quaternion(),
        new THREE.Vector3(1, 1, 1),
      );
      pole.setMatrixAt(i, matrix);

      matrix.compose(
        new THREE.Vector3(p.x, p.y + POLE_HEIGHT + 0.015, p.z),
        new THREE.Quaternion(),
        new THREE.Vector3(1, 1, 1),
      );
      lamp.setMatrixAt(i, matrix);
    });
    pole.instanceMatrix.needsUpdate = true;
    lamp.instanceMatrix.needsUpdate = true;
  }, [positions]);

  if (positions.length === 0) return null;

  return (
    <group>
      <instancedMesh ref={poleRef} args={[undefined, undefined, positions.length]} castShadow>
        <cylinderGeometry args={[0.006, 0.008, POLE_HEIGHT, 5]} />
        <meshStandardMaterial color={PILLAR_CONCRETE} roughness={0.8} metalness={0.3} />
      </instancedMesh>

      <instancedMesh ref={lampRef} args={[undefined, undefined, positions.length]}>
        <sphereGeometry args={[0.014, 6, 6]} />
        <meshBasicMaterial color={STREETLIGHT_GLOW} toneMapped={false} />
      </instancedMesh>
    </group>
  );
}
