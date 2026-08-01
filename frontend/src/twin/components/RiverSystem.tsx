import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { MeshReflectorMaterial } from "@react-three/drei";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { buildRiverCurves, buildLakeCenters, buildRibbonGeometry, RIVER_HEIGHT } from "@/twin/utils/network";
import { WATER_DEEP, WATER_SURFACE } from "@/twin/utils/theme";

const RIVER_WIDTH = 0.9;
const RIVER_SEGMENTS = 48;
const LAKE_RADIUS = 1.1;

/** Rivers + a couple of small lakes, all sharing one soft-reflective water material. Water "moves"
 * via a light per-frame vertex ripple on the river ribbon (a narrower, cheaper variant of
 * `TerrainMesh`'s wave technique) plus the reflector's own animated distortion. */
interface RiverSystemProps {
  reduceMotion: boolean;
}

export function RiverSystem({ reduceMotion }: RiverSystemProps) {
  const riverMeshRef = useRef<THREE.Mesh>(null);

  const riverGeometry = useMemo(() => {
    const curves = buildRiverCurves();
    const ribbons = curves.map((curve) => buildRibbonGeometry(curve, RIVER_WIDTH, RIVER_SEGMENTS));
    return mergeGeometries(ribbons, false);
  }, []);

  const basePositions = useMemo(() => {
    const position = riverGeometry.attributes.position;
    return Float32Array.from(position.array);
  }, [riverGeometry]);

  const lakeCenters = useMemo(() => buildLakeCenters(), []);

  useFrame(({ clock }) => {
    if (reduceMotion) return;
    const mesh = riverMeshRef.current;
    if (!mesh) return;
    const position = mesh.geometry.attributes.position as THREE.BufferAttribute;
    const t = clock.getElapsedTime();

    for (let i = 0; i < position.count; i++) {
      const x = basePositions[i * 3];
      const z = basePositions[i * 3 + 2];
      const baseY = basePositions[i * 3 + 1];
      const ripple = Math.sin(x * 1.6 + z * 1.1 + t * 1.4) * 0.012 + Math.sin(x * 0.7 - t * 0.9) * 0.008;
      position.setY(i, baseY + ripple);
    }
    position.needsUpdate = true;
  });

  return (
    <group>
      <mesh ref={riverMeshRef} geometry={riverGeometry} receiveShadow>
        <MeshReflectorMaterial
          color={WATER_SURFACE}
          mirror={0.4}
          resolution={512}
          mixBlur={8}
          mixStrength={1.2}
          blur={[200, 80]}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.2}
          depthScale={0.6}
          roughness={0.35}
          metalness={0.1}
        />
      </mesh>

      {lakeCenters.map((center, i) => (
        <mesh key={i} position={[center.x, RIVER_HEIGHT, center.z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[LAKE_RADIUS, 40]} />
          <MeshReflectorMaterial
            color={WATER_DEEP}
            mirror={0.55}
            resolution={512}
            mixBlur={6}
            mixStrength={1.4}
            blur={[150, 60]}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.2}
            depthScale={0.6}
            roughness={0.25}
            metalness={0.15}
          />
        </mesh>
      ))}
    </group>
  );
}
