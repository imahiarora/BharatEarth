import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { projectLatLngToPlane } from "@/twin/utils/geo";
import { BUILDING_FACADE, BUILDING_FACADE_ALT, WINDOW_GLOW } from "@/twin/utils/theme";
import { useTwinStore } from "@/store";
import type { ReactionLevels } from "@/twin/utils/simulationReaction";
import type { City } from "@/twin/types";

interface CityscapeProps {
  cities: City[];
  reactionRef: React.MutableRefObject<ReactionLevels>;
}

const BASE_EMISSIVE = 1.1;
const BASE_EMISSIVE_ALT = 0.85;
const facadeColor = new THREE.Color(BUILDING_FACADE);
const facadeColorAlt = new THREE.Color(BUILDING_FACADE_ALT);
// Desaturated, still-in-family gray each facade lerps toward under heavy pollution.
const desaturatedGray = new THREE.Color(0.35, 0.36, 0.38);
const scratchColor = new THREE.Color();

interface BuildingInstance {
  x: number;
  z: number;
  rotationY: number;
  width: number;
  depth: number;
  height: number;
  facadeAlt: boolean;
  cityId: string;
}

const TIER_BUILDING_COUNT: Record<City["tier"], number> = {
  METRO: 22,
  TIER_1: 14,
  TIER_2: 9,
  TIER_3: 5,
};

const TIER_MAX_HEIGHT: Record<City["tier"], number> = {
  METRO: 3.2,
  TIER_1: 2.2,
  TIER_2: 1.5,
  TIER_3: 1.0,
};

const CLUSTER_RADIUS = 1.35;
const CLUSTER_INNER_GAP = 0.16;

/** Deterministic pseudo-random generator (mulberry32) so the skyline is stable across renders/reloads. */
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seedFromString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (Math.imul(31, hash) + value.charCodeAt(i)) | 0;
  }
  return hash;
}

let windowTexture: THREE.Texture | null = null;

/** A tiled canvas texture of glowing window strips, used as the emissive map for every building facade. */
function getWindowTexture(): THREE.Texture {
  if (windowTexture) return windowTexture;
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = "#ffffff";
  const rows = 8;
  const cols = 6;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if ((r + c) % 3 === 0) continue; // dark/unlit window, breaks up the grid
      const w = size / cols;
      const h = size / rows;
      ctx.globalAlpha = 0.55 + ((r * cols + c) % 4) * 0.12;
      ctx.fillRect(c * w + w * 0.22, r * h + h * 0.28, w * 0.56, h * 0.44);
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.needsUpdate = true;
  windowTexture = texture;
  return texture;
}

/**
 * Procedural low-poly skyline: a cluster of instanced building boxes grown around every city
 * marker, denser and taller for higher-tier cities. There are no glTF/city assets in this repo —
 * generating geometry procedurally with InstancedMesh keeps this to two draw calls total
 * regardless of how many buildings are on screen, which is what makes "the city is the interface"
 * affordable at a national scale (dozens of cities, hundreds of buildings).
 */
export function Cityscape({ cities, reactionRef }: CityscapeProps) {
  const bodyRef = useRef<THREE.InstancedMesh>(null);
  const altBodyRef = useRef<THREE.InstancedMesh>(null);
  const materialRef = useRef<THREE.MeshStandardMaterial>(null);
  const materialAltRef = useRef<THREE.MeshStandardMaterial>(null);
  const setHoveredCity = useTwinStore((s) => s.setHoveredCity);

  // Citywide pollution desaturation + energy illumination — a shared material per instanced mesh,
  // so this is two color lerps and two scalar updates a frame regardless of building count.
  useFrame(() => {
    const { pollution, energy } = reactionRef.current;

    if (materialRef.current) {
      scratchColor.copy(facadeColor).lerp(desaturatedGray, Math.min(1, pollution));
      materialRef.current.color.copy(scratchColor);
      materialRef.current.emissiveIntensity = BASE_EMISSIVE + energy * 0.9;
    }
    if (materialAltRef.current) {
      scratchColor.copy(facadeColorAlt).lerp(desaturatedGray, Math.min(1, pollution));
      materialAltRef.current.color.copy(scratchColor);
      materialAltRef.current.emissiveIntensity = BASE_EMISSIVE_ALT + energy * 0.9;
    }
  });

  const { primary, alt } = useMemo(() => {
    const primaryList: BuildingInstance[] = [];
    const altList: BuildingInstance[] = [];

    for (const city of cities) {
      const { x: cx, z: cz } = projectLatLngToPlane(city.latitude, city.longitude);
      const rand = mulberry32(seedFromString(city.id));
      const count = TIER_BUILDING_COUNT[city.tier];
      const maxHeight = TIER_MAX_HEIGHT[city.tier];

      for (let i = 0; i < count; i++) {
        const angle = rand() * Math.PI * 2;
        const dist = CLUSTER_INNER_GAP + rand() * CLUSTER_RADIUS;
        const width = 0.09 + rand() * 0.1;
        const depth = 0.09 + rand() * 0.1;
        const height = 0.15 + rand() * maxHeight;

        const building: BuildingInstance = {
          x: cx + Math.cos(angle) * dist,
          z: cz + Math.sin(angle) * dist,
          rotationY: rand() * Math.PI * 2,
          width,
          depth,
          height,
          facadeAlt: rand() > 0.6,
          cityId: city.id,
        };

        (building.facadeAlt ? altList : primaryList).push(building);
      }
    }

    return { primary: primaryList, alt: altList };
  }, [cities]);

  const applyInstances = (mesh: THREE.InstancedMesh | null, buildings: BuildingInstance[]) => {
    if (!mesh) return;
    const matrix = new THREE.Matrix4();
    buildings.forEach((b, i) => {
      matrix.compose(
        new THREE.Vector3(b.x, b.height / 2, b.z),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(0, b.rotationY, 0)),
        new THREE.Vector3(b.width, b.height, b.depth),
      );
      mesh.setMatrixAt(i, matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  };

  useLayoutEffect(() => applyInstances(bodyRef.current, primary), [primary]);
  useLayoutEffect(() => applyInstances(altBodyRef.current, alt), [alt]);

  const windowMap = useMemo(() => getWindowTexture(), []);

  // Hovering any building instance updates the shared "hovered city" store, which is what drives
  // the floating holographic HUD panel (`HoloCityAnchor`) toward that building's city. Reads
  // `instanceId` off the raycast hit to resolve which building — and therefore which city — is
  // under the pointer, without any per-building React state or event listeners.
  const handleBuildingPointerMove = (buildings: BuildingInstance[]) => (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    if (event.instanceId === undefined) return;
    const building = buildings[event.instanceId];
    if (!building) return;
    setHoveredCity(building.cityId);
    document.body.style.cursor = "pointer";
  };

  const handleBuildingPointerOut = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    setHoveredCity(null);
    document.body.style.cursor = "auto";
  };

  if (primary.length === 0 && alt.length === 0) return null;

  return (
    <group>
      {primary.length > 0 && (
        <instancedMesh
          ref={bodyRef}
          args={[undefined, undefined, primary.length]}
          castShadow
          receiveShadow
          onPointerMove={handleBuildingPointerMove(primary)}
          onPointerOut={handleBuildingPointerOut}
        >
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial
            ref={materialRef}
            color={BUILDING_FACADE}
            emissive={WINDOW_GLOW}
            emissiveMap={windowMap}
            emissiveIntensity={BASE_EMISSIVE}
            roughness={0.55}
            metalness={0.35}
          />
        </instancedMesh>
      )}
      {alt.length > 0 && (
        <instancedMesh
          ref={altBodyRef}
          args={[undefined, undefined, alt.length]}
          castShadow
          receiveShadow
          onPointerMove={handleBuildingPointerMove(alt)}
          onPointerOut={handleBuildingPointerOut}
        >
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial
            ref={materialAltRef}
            color={BUILDING_FACADE_ALT}
            emissive={WINDOW_GLOW}
            emissiveMap={windowMap}
            emissiveIntensity={BASE_EMISSIVE_ALT}
            roughness={0.6}
            metalness={0.3}
          />
        </instancedMesh>
      )}
    </group>
  );
}
