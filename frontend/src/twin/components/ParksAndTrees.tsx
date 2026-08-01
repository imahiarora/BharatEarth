import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { projectLatLngToPlane } from "@/twin/utils/geo";
import { CITY_ROAD_RADIUS, GROUND_CLEARANCE } from "@/twin/utils/network";
import { mulberry32, seedFromString } from "@/twin/utils/random";
import { PARK_GROUND, FOLIAGE, FOLIAGE_ALT, TREE_TRUNK } from "@/twin/utils/theme";
import type { ReactionLevels } from "@/twin/utils/simulationReaction";
import type { City } from "@/twin/types";

const TREES_PER_CITY = 10;
const PARK_RADIUS = 0.55;
/** Width of the "growing in" ramp around each tree's activation threshold — a hard cutoff would
 * make growth look like popping in/out instead of a gradual reveal. */
const GROWTH_WINDOW = 0.18;

interface TreeInstance {
  x: number;
  z: number;
  scale: number;
  phase: number;
  altFoliage: boolean;
  /** This tree only fully grows in once `green` passes this threshold — spreads the fixed pool of
   * trees out over the 0-1 range so "Green Initiative" reads as trees gradually appearing. */
  activation: number;
}

interface ParksAndTreesProps {
  cities: City[];
  reduceMotion: boolean;
  reactionRef: React.MutableRefObject<ReactionLevels>;
}

function growthFactor(green: number, activation: number): number {
  return Math.min(1, Math.max(0, (green - activation + GROWTH_WINDOW) / GROWTH_WINDOW));
}

/** A park patch plus a scattering of instanced trees near every city; foliage sways gently in a
 * per-frame `useFrame` loop (a small phase-offset rotation, not a real wind shader). */
export function ParksAndTrees({ cities, reduceMotion, reactionRef }: ParksAndTreesProps) {
  const parkGeometry = useMemo(() => {
    const patches = cities.map((city) => {
      const { x, z } = projectLatLngToPlane(city.latitude, city.longitude);
      const rand = mulberry32(seedFromString(city.id + "-park"));
      const angle = rand() * Math.PI * 2;
      const dist = CITY_ROAD_RADIUS * 0.85;
      const cx = x + Math.cos(angle) * dist;
      const cz = z + Math.sin(angle) * dist;

      const geo = new THREE.CircleGeometry(PARK_RADIUS, 20);
      geo.rotateX(-Math.PI / 2);
      // `GROUND_CLEARANCE` keeps the park patch clear of `TerrainMesh`'s animated bumps beneath it.
      geo.translate(cx, GROUND_CLEARANCE - 0.01, cz);
      return geo;
    });
    return patches.length > 0 ? mergeGeometries(patches, false) : null;
  }, [cities]);

  const trees = useMemo<TreeInstance[]>(() => {
    const list: TreeInstance[] = [];
    for (const city of cities) {
      const { x, z } = projectLatLngToPlane(city.latitude, city.longitude);
      const parkRand = mulberry32(seedFromString(city.id + "-park"));
      const parkAngle = parkRand() * Math.PI * 2;
      const parkDist = CITY_ROAD_RADIUS * 0.85;
      const parkCx = x + Math.cos(parkAngle) * parkDist;
      const parkCz = z + Math.sin(parkAngle) * parkDist;

      const rand = mulberry32(seedFromString(city.id + "-trees"));
      for (let i = 0; i < TREES_PER_CITY; i++) {
        const angle = rand() * Math.PI * 2;
        const dist = rand() * PARK_RADIUS * 0.9;
        list.push({
          x: parkCx + Math.cos(angle) * dist,
          z: parkCz + Math.sin(angle) * dist,
          scale: 0.7 + rand() * 0.6,
          phase: rand() * Math.PI * 2,
          altFoliage: rand() > 0.5,
          activation: rand(),
        });
      }
    }
    return list;
  }, [cities]);

  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const foliageRef = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const foliage = foliageRef.current;
    if (!foliage) return;
    const color = new THREE.Color();
    trees.forEach((tree, i) => {
      color.set(tree.altFoliage ? FOLIAGE_ALT : FOLIAGE);
      foliage.setColorAt(i, color);
    });
    if (foliage.instanceColor) foliage.instanceColor.needsUpdate = true;
  }, [trees]);

  useFrame(({ clock }) => {
    const foliage = foliageRef.current;
    const trunk = trunkRef.current;
    if (!foliage || !trunk) return;
    const t = reduceMotion ? 0 : clock.getElapsedTime();
    const green = reactionRef.current.green;
    const matrix = new THREE.Matrix4();
    const trunkMatrix = new THREE.Matrix4();
    const quaternion = new THREE.Quaternion();
    const euler = new THREE.Euler();

    trees.forEach((tree, i) => {
      const grown = tree.scale * growthFactor(green, tree.activation);

      const sway = Math.sin(t * 1.1 + tree.phase) * 0.06;
      euler.set(sway * 0.4, 0, sway);
      quaternion.setFromEuler(euler);
      matrix.compose(
        new THREE.Vector3(tree.x, GROUND_CLEARANCE + 0.22 * grown, tree.z),
        quaternion,
        new THREE.Vector3(grown, grown, grown),
      );
      foliage.setMatrixAt(i, matrix);

      trunkMatrix.compose(
        new THREE.Vector3(tree.x, GROUND_CLEARANCE + 0.09 * grown, tree.z),
        new THREE.Quaternion(),
        new THREE.Vector3(grown, grown, grown),
      );
      trunk.setMatrixAt(i, trunkMatrix);
    });
    foliage.instanceMatrix.needsUpdate = true;
    trunk.instanceMatrix.needsUpdate = true;
  });

  if (trees.length === 0) return null;

  return (
    <group>
      {parkGeometry && (
        <mesh geometry={parkGeometry} receiveShadow>
          <meshStandardMaterial color={PARK_GROUND} roughness={0.95} metalness={0} />
        </mesh>
      )}

      <instancedMesh ref={trunkRef} args={[undefined, undefined, trees.length]} castShadow receiveShadow>
        <cylinderGeometry args={[0.015, 0.022, 0.18, 6]} />
        <meshStandardMaterial color={TREE_TRUNK} roughness={0.9} />
      </instancedMesh>

      <instancedMesh ref={foliageRef} args={[undefined, undefined, trees.length]} castShadow>
        <icosahedronGeometry args={[0.13, 0]} />
        {/* Base color stays white — per-instance color (set via `setColorAt` above) supplies the actual tint. */}
        <meshStandardMaterial color="#ffffff" roughness={0.85} />
      </instancedMesh>
    </group>
  );
}
