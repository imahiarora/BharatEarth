import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { buildMetroCurves, buildRibbonGeometry } from "@/twin/utils/network";
import { RAIL_TRACK, TRAIN_BODY, TRAIN_ACCENT, TRAIN_HEADLIGHT } from "@/twin/utils/theme";
import type { City } from "@/twin/types";

const RAIL_WIDTH = 0.1;
const RAIL_SEGMENTS = 20;
const TRAIN_LENGTH = 0.22;
const TRAINS_PER_LINE = 2;
const TRAIN_SPEED = 0.045; // fraction of curve length per second

interface MetroSystemProps {
  cities: City[];
  reduceMotion: boolean;
}

interface TrainInstance {
  curve: THREE.CatmullRomCurve3;
  t: number;
  direction: 1 | -1;
}

/** Elevated metro corridor connecting the largest cities, with an instanced fleet of trains that
 * continuously advance along their line (looping, alternating direction per train for a livelier
 * "two-way service" feel) rather than a single train per line. */
export function MetroSystem({ cities, reduceMotion }: MetroSystemProps) {
  const curves = useMemo(() => buildMetroCurves(cities), [cities]);

  const deckGeometry = useMemo(() => {
    if (curves.length === 0) return null;
    return mergeGeometries(
      curves.map((curve) => buildRibbonGeometry(curve, RAIL_WIDTH, RAIL_SEGMENTS)),
      false,
    );
  }, [curves]);

  const trains = useMemo<TrainInstance[]>(() => {
    const list: TrainInstance[] = [];
    for (const curve of curves) {
      for (let i = 0; i < TRAINS_PER_LINE; i++) {
        list.push({ curve, t: i / TRAINS_PER_LINE, direction: i % 2 === 0 ? 1 : -1 });
      }
    }
    return list;
  }, [curves]);

  const trainMeshRef = useRef<THREE.InstancedMesh>(null);
  const headlightRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((_, delta) => {
    const trainMesh = trainMeshRef.current;
    const headlightMesh = headlightRef.current;
    if (!trainMesh) return;

    trains.forEach((train, i) => {
      if (!reduceMotion) {
        train.t += (delta * TRAIN_SPEED * train.direction) / Math.max(0.5, train.curve.getLength());
        train.t = ((train.t % 1) + 1) % 1;
      }

      const point = train.curve.getPointAt(train.t);
      const heading = train.curve.getTangentAt(train.t).multiplyScalar(train.direction);
      dummy.position.copy(point).setY(point.y + 0.05);
      dummy.lookAt(point.clone().add(heading));
      dummy.updateMatrix();
      trainMesh.setMatrixAt(i, dummy.matrix);

      if (headlightMesh) {
        const headPos = point.clone().addScaledVector(heading, TRAIN_LENGTH / 2);
        dummy.position.copy(headPos).setY(headPos.y + 0.05);
        dummy.updateMatrix();
        headlightMesh.setMatrixAt(i, dummy.matrix);
      }
    });

    trainMesh.instanceMatrix.needsUpdate = true;
    if (headlightMesh) headlightMesh.instanceMatrix.needsUpdate = true;
  });

  if (curves.length === 0) return null;

  return (
    <group>
      {deckGeometry && (
        <mesh geometry={deckGeometry} receiveShadow>
          <meshStandardMaterial color={RAIL_TRACK} roughness={0.6} metalness={0.5} />
        </mesh>
      )}

      <instancedMesh ref={trainMeshRef} args={[undefined, undefined, trains.length]} castShadow>
        <boxGeometry args={[TRAIN_LENGTH, 0.09, 0.08]} />
        <meshStandardMaterial color={TRAIN_BODY} emissive={TRAIN_ACCENT} emissiveIntensity={0.35} roughness={0.35} metalness={0.6} />
      </instancedMesh>

      <instancedMesh ref={headlightRef} args={[undefined, undefined, trains.length]}>
        <sphereGeometry args={[0.02, 8, 8]} />
        <meshBasicMaterial color={TRAIN_HEADLIGHT} toneMapped={false} />
      </instancedMesh>
    </group>
  );
}
