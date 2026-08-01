import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {
  buildHighwayNetwork,
  buildLocalRoads,
  buildFlyoverCurves,
  buildRibbonGeometry,
} from "@/twin/utils/network";
import { ROAD_ASPHALT, ROAD_MARKING, FLYOVER_DECK, PILLAR_CONCRETE, CONGESTION_GLOW } from "@/twin/utils/theme";
import type { ReactionLevels } from "@/twin/utils/simulationReaction";
import type { City } from "@/twin/types";

const ROAD_WIDTH = 0.16;
const HIGHWAY_WIDTH = 0.22;
const FLYOVER_WIDTH = 0.24;
const FLYOVER_RISE = 0.55;
const RIBBON_SEGMENTS = 24;
const BASE_ROAD_EMISSIVE = 0.35;
const BASE_FLYOVER_EMISSIVE = 0.3;
const calmGlow = new THREE.Color(ROAD_MARKING);
const congestedGlow = new THREE.Color(CONGESTION_GLOW);
const scratchGlow = new THREE.Color();

let roadTexture: THREE.Texture | null = null;

/** Tileable asphalt-with-lane-markings texture — U (canvas X) repeats along the road's length, V
 * (canvas Y) spans the road's width exactly once per ribbon, matching `buildRibbonGeometry`'s UVs. */
function getRoadTexture(): THREE.Texture {
  if (roadTexture) return roadTexture;
  const w = 64;
  const h = 64;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = ROAD_ASPHALT;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = ROAD_MARKING;
  ctx.globalAlpha = 0.8;
  ctx.fillRect(0, 2, w, 1.5);
  ctx.fillRect(0, h - 3.5, w, 1.5);

  ctx.globalAlpha = 0.55;
  ctx.fillRect(w * 0.15, h / 2 - 1, w * 0.7, 2);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.needsUpdate = true;
  roadTexture = texture;
  return texture;
}

function flyoverRise(t: number): number {
  // Smooth up-and-down arc: 0 at both ends, `FLYOVER_RISE` at the midpoint.
  return Math.sin(t * Math.PI) * FLYOVER_RISE;
}

interface RoadNetworkProps {
  cities: City[];
  reactionRef: React.MutableRefObject<ReactionLevels>;
}

/** The full road network: national highways + per-city local streets (ground level, merged into
 * one draw call) and elevated flyover overpasses with support pillars (a second draw call). */
export function RoadNetwork({ cities, reactionRef }: RoadNetworkProps) {
  const texture = useMemo(() => getRoadTexture(), []);
  const roadMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const flyoverMatRef = useRef<THREE.MeshStandardMaterial>(null);

  // Congestion reads as the lane-marking glow shifting from calm cyan toward a warm red-amber,
  // brightening slightly too — a simulated "traffic is heavy tonight" look.
  useFrame(() => {
    const traffic = Math.min(1, reactionRef.current.traffic);
    scratchGlow.copy(calmGlow).lerp(congestedGlow, traffic);

    if (roadMatRef.current) {
      roadMatRef.current.emissive.copy(scratchGlow);
      roadMatRef.current.emissiveIntensity = BASE_ROAD_EMISSIVE + traffic * 0.5;
    }
    if (flyoverMatRef.current) {
      flyoverMatRef.current.emissive.copy(scratchGlow);
      flyoverMatRef.current.emissiveIntensity = BASE_FLYOVER_EMISSIVE + traffic * 0.5;
    }
  });

  const groundGeometry = useMemo(() => {
    const highways = buildHighwayNetwork(cities).map((curve) =>
      buildRibbonGeometry(curve, HIGHWAY_WIDTH, RIBBON_SEGMENTS),
    );
    const local = buildLocalRoads(cities).map((curve) => buildRibbonGeometry(curve, ROAD_WIDTH, 20));
    const all = [...highways, ...local];
    if (all.length === 0) return null;
    return mergeGeometries(all, false);
  }, [cities]);

  const { flyoverGeometry, pillarMatrices } = useMemo(() => {
    const curves = buildFlyoverCurves(cities);
    if (curves.length === 0) return { flyoverGeometry: null as THREE.BufferGeometry | null, pillarMatrices: [] };

    const decks = curves.map((curve) => buildRibbonGeometry(curve, FLYOVER_WIDTH, RIBBON_SEGMENTS, flyoverRise));
    const merged = mergeGeometries(decks, false);

    const matrices: THREE.Matrix4[] = [];
    const pillarCount = 5;
    for (const curve of curves) {
      for (let i = 1; i < pillarCount; i++) {
        const t = i / pillarCount;
        const point = curve.getPointAt(t);
        const rise = flyoverRise(t);
        const height = rise + 0.05;
        const matrix = new THREE.Matrix4();
        matrix.compose(
          new THREE.Vector3(point.x, height / 2, point.z),
          new THREE.Quaternion(),
          new THREE.Vector3(1, height, 1),
        );
        matrices.push(matrix);
      }
    }

    return { flyoverGeometry: merged, pillarMatrices: matrices };
  }, [cities]);

  return (
    <group>
      {groundGeometry && (
        <mesh geometry={groundGeometry} receiveShadow>
          {/* A faint emissive tint (matching the lane-marking texture) keeps the road network
              legibly lit under heavy AO/shadow, the same "glowing grid" technique TerrainMesh
              already uses — otherwise a thin, low-contrast asphalt ribbon reads as invisible. */}
          <meshStandardMaterial
            ref={roadMatRef}
            map={texture}
            emissive={ROAD_MARKING}
            emissiveMap={texture}
            emissiveIntensity={BASE_ROAD_EMISSIVE}
            roughness={0.92}
            metalness={0.05}
          />
        </mesh>
      )}

      {flyoverGeometry && (
        <mesh geometry={flyoverGeometry} receiveShadow castShadow>
          <meshStandardMaterial
            ref={flyoverMatRef}
            color={FLYOVER_DECK}
            map={texture}
            emissive={ROAD_MARKING}
            emissiveMap={texture}
            emissiveIntensity={BASE_FLYOVER_EMISSIVE}
            roughness={0.85}
            metalness={0.15}
          />
        </mesh>
      )}

      {pillarMatrices.length > 0 && <Pillars matrices={pillarMatrices} />}
    </group>
  );
}

function Pillars({ matrices }: { matrices: THREE.Matrix4[] }) {
  return (
    <instancedMesh
      ref={(mesh) => {
        if (!mesh) return;
        matrices.forEach((m, i) => mesh.setMatrixAt(i, m));
        mesh.instanceMatrix.needsUpdate = true;
      }}
      args={[undefined, undefined, matrices.length]}
      castShadow
      receiveShadow
    >
      <cylinderGeometry args={[0.05, 0.07, 1, 8]} />
      <meshStandardMaterial color={PILLAR_CONCRETE} roughness={0.9} metalness={0.1} />
    </instancedMesh>
  );
}
