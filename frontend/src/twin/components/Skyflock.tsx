import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { projectLatLngToPlane } from "@/twin/utils/geo";
import { mulberry32, seedFromString } from "@/twin/utils/random";
import { BIRD_SILHOUETTE } from "@/twin/utils/theme";
import type { City } from "@/twin/types";

const BIRDS_PER_FLOCK = 4;

interface Bird {
  centerX: number;
  centerZ: number;
  baseHeight: number;
  radiusX: number;
  radiusZ: number;
  speed: number;
  phase: number;
  flapPhase: number;
}

interface SkyflockProps {
  cities: City[];
  reduceMotion: boolean;
}

/** A handful of small flocks circling above the largest cities — simple procedural Lissajous
 * loops (not a boids simulation), banked toward the turn and with a per-instance wing-flap. */
export function Skyflock({ cities, reduceMotion }: SkyflockProps) {
  const birds = useMemo<Bird[]>(() => {
    const flockCenters = cities.filter((c) => c.tier === "METRO" || c.isStateCapital).slice(0, 6);
    const list: Bird[] = [];

    for (const city of flockCenters) {
      const { x, z } = projectLatLngToPlane(city.latitude, city.longitude);
      const rand = mulberry32(seedFromString(city.id + "-birds"));
      for (let i = 0; i < BIRDS_PER_FLOCK; i++) {
        list.push({
          centerX: x,
          centerZ: z,
          baseHeight: 3.6 + rand() * 1.2,
          radiusX: 1.1 + rand() * 0.6,
          radiusZ: 0.8 + rand() * 0.5,
          speed: 0.35 + rand() * 0.25,
          phase: rand() * Math.PI * 2,
          flapPhase: rand() * Math.PI * 2,
        });
      }
    }
    return list;
  }, [cities]);

  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame(({ clock }) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const t = reduceMotion ? 0 : clock.getElapsedTime();

    birds.forEach((bird, i) => {
      const angle = t * bird.speed + bird.phase;
      const x = bird.centerX + Math.cos(angle) * bird.radiusX;
      const z = bird.centerZ + Math.sin(angle * 1.3) * bird.radiusZ;
      const y = bird.baseHeight + Math.sin(angle * 2) * 0.15;

      const nextAngle = angle + 0.05;
      const nx = bird.centerX + Math.cos(nextAngle) * bird.radiusX;
      const nz = bird.centerZ + Math.sin(nextAngle * 1.3) * bird.radiusZ;

      dummy.position.set(x, y, z);
      dummy.lookAt(nx, y, nz);
      const flap = 0.6 + Math.abs(Math.sin(t * 9 + bird.flapPhase)) * 0.7;
      dummy.scale.set(1, flap, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  });

  if (birds.length === 0) return null;

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, birds.length]}>
      <coneGeometry args={[0.03, 0.09, 4]} />
      <meshBasicMaterial color={BIRD_SILHOUETTE} />
    </instancedMesh>
  );
}
