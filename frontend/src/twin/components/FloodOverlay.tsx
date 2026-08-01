import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { MeshReflectorMaterial } from "@react-three/drei";
import * as THREE from "three";
import { PLANE_EXTENT } from "@/twin/utils/geo";
import { FLOOD_WATER, RAIN_STREAK } from "@/twin/utils/theme";
import { mulberry32 } from "@/twin/utils/random";
import type { ReactionLevels } from "@/twin/utils/simulationReaction";

const RAIN_COUNT = 500;
const RAIN_HEIGHT = 8;
const RAIN_FALL_SPEED = 9;
const WATER_LOW = -3; // resting position, well below the terrain, effectively hidden
const WATER_HIGH = 0.42; // above ROAD_HEIGHT (0.22) and FLYOVER_RISE clearance — visibly submerges roads
const VISIBILITY_EPSILON = 0.02;

interface FloodOverlayProps {
  reactionRef: React.MutableRefObject<ReactionLevels>;
}

/**
 * Rain + a citywide rising water plane, both driven by `reactionRef.current.flood`. Renders
 * nothing while flood is at/near its calm-baseline (0), so the idle scene pays no extra cost —
 * this only becomes active once a flood-leaning simulation result comes in.
 */
export function FloodOverlay({ reactionRef }: FloodOverlayProps) {
  const waterRef = useRef<THREE.Mesh>(null);
  const rainRef = useRef<THREE.Points>(null);
  const groupRef = useRef<THREE.Group>(null);

  const { positions, seeds } = useMemo(() => {
    const rand = mulberry32(2024);
    const pos = new Float32Array(RAIN_COUNT * 3);
    const seed = new Float32Array(RAIN_COUNT);
    for (let i = 0; i < RAIN_COUNT; i++) {
      pos[i * 3] = (rand() - 0.5) * PLANE_EXTENT * 1.6;
      pos[i * 3 + 1] = rand() * RAIN_HEIGHT;
      pos[i * 3 + 2] = (rand() - 0.5) * PLANE_EXTENT * 1.6;
      seed[i] = rand();
    }
    return { positions: pos, seeds: seed };
  }, []);

  useFrame((_, delta) => {
    const flood = reactionRef.current.flood;
    const visible = flood > VISIBILITY_EPSILON;

    if (groupRef.current) groupRef.current.visible = visible;
    if (!visible) return;

    if (waterRef.current) {
      const targetY = WATER_LOW + (WATER_HIGH - WATER_LOW) * flood;
      waterRef.current.position.y += (targetY - waterRef.current.position.y) * Math.min(1, delta * 0.8);
    }

    if (rainRef.current) {
      const position = rainRef.current.geometry.attributes.position as THREE.BufferAttribute;
      const fallSpeed = RAIN_FALL_SPEED * flood;
      for (let i = 0; i < RAIN_COUNT; i++) {
        let y = position.getY(i) - fallSpeed * delta;
        if (y < 0) y = RAIN_HEIGHT * (0.6 + seeds[i] * 0.4);
        position.setY(i, y);
      }
      position.needsUpdate = true;

      const material = rainRef.current.material as THREE.PointsMaterial;
      material.opacity = Math.min(0.55, flood * 0.7);
    }
  });

  return (
    <group ref={groupRef} visible={false}>
      <mesh ref={waterRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, WATER_LOW, 0]} receiveShadow>
        <planeGeometry args={[PLANE_EXTENT * 2.4, PLANE_EXTENT * 2.4]} />
        <MeshReflectorMaterial
          color={FLOOD_WATER}
          mirror={0.35}
          resolution={256}
          mixBlur={10}
          mixStrength={1.5}
          blur={[300, 100]}
          minDepthThreshold={0.3}
          maxDepthThreshold={1.4}
          depthScale={0.8}
          roughness={0.4}
          metalness={0.05}
          transparent
          opacity={0.82}
        />
      </mesh>

      <points ref={rainRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color={RAIN_STREAK}
          size={0.035}
          transparent
          opacity={0}
          depthWrite={false}
          sizeAttenuation
        />
      </points>
    </group>
  );
}
