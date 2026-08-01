import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { buildHighwayNetwork, buildLocalRoads } from "@/twin/utils/network";
import { mulberry32 } from "@/twin/utils/random";
import { CAR_COLORS } from "@/twin/utils/theme";
import type { ReactionLevels } from "@/twin/utils/simulationReaction";
import type { City } from "@/twin/types";

const CARS_PER_ROAD_CURVE = 3;
const MAX_CARS = 90;
const CAR_LENGTH = 0.05;
const BASE_SPEED = 0.06;

interface CarInstance {
  curve: THREE.CatmullRomCurve3;
  t: number;
  direction: 1 | -1;
  speed: number;
  /** This car is only visible once `traffic` reaches this threshold — spreads the fixed pool of
   * 90 cars out so "traffic" reads as more/fewer visible cars, not an instant on/off switch. */
  activation: number;
}

interface TrafficSystemProps {
  cities: City[];
  reduceMotion: boolean;
  reactionRef: React.MutableRefObject<ReactionLevels>;
}

/** Cars continuously advancing along the road network's curves — the same "advance t along a
 * curve every frame" technique as `MetroSystem`'s trains, at a smaller scale and higher count. */
export function TrafficSystem({ cities, reduceMotion, reactionRef }: TrafficSystemProps) {
  const cars = useMemo<CarInstance[]>(() => {
    const curves = [...buildHighwayNetwork(cities), ...buildLocalRoads(cities)];
    const rand = mulberry32(42);
    const list: CarInstance[] = [];

    for (const curve of curves) {
      if (list.length >= MAX_CARS) break;
      for (let i = 0; i < CARS_PER_ROAD_CURVE && list.length < MAX_CARS; i++) {
        list.push({
          curve,
          t: rand(),
          direction: rand() > 0.5 ? 1 : -1,
          speed: BASE_SPEED * (0.7 + rand() * 0.6),
          activation: rand(),
        });
      }
    }
    return list;
  }, [cities]);

  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const rand = mulberry32(7);
    const color = new THREE.Color();
    cars.forEach((_, i) => {
      color.set(CAR_COLORS[Math.floor(rand() * CAR_COLORS.length)]);
      mesh.setColorAt(i, color);
    });
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [cars]);

  useFrame((_, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const traffic = reactionRef.current.traffic;
    // Heavier traffic both reveals more of the fixed 90-car pool *and* slows everyone down —
    // congestion, not just "more cars."
    const congestionSlowdown = 1 - Math.min(0.55, traffic * 0.55);

    cars.forEach((car, i) => {
      const active = car.activation <= traffic;

      if (!reduceMotion && active) {
        const length = Math.max(0.5, car.curve.getLength());
        car.t += (delta * car.speed * congestionSlowdown * car.direction) / length;
        car.t = ((car.t % 1) + 1) % 1;
      }

      const point = car.curve.getPointAt(car.t);
      const heading = car.curve.getTangentAt(car.t).multiplyScalar(car.direction);
      dummy.position.copy(point).setY(point.y + 0.02);
      dummy.lookAt(point.clone().add(heading));
      dummy.scale.setScalar(active ? 1 : 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  });

  if (cars.length === 0) return null;

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, cars.length]} castShadow>
      <boxGeometry args={[CAR_LENGTH, 0.02, 0.026]} />
      {/* A modest flat emissive tint (on top of each instance's own varied diffuse color from
          `setColorAt` above) — cars read as having lit headlights/taillights at night and pick up
          a soft glow under bloom post-processing, instead of relying on scene lights alone. */}
      <meshStandardMaterial color="#ffffff" emissive="#3dd6f5" emissiveIntensity={0.4} roughness={0.4} metalness={0.5} />
    </instancedMesh>
  );
}
