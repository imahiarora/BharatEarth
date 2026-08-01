import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useTwinStore } from "@/store";

interface OrbitControlsLike {
  target: THREE.Vector3;
}

interface CameraFlyControllerProps {
  controlsRef: React.RefObject<OrbitControlsLike>;
}

const LERP_FACTOR = 0.045;
const ARRIVE_EPSILON = 0.05;

/**
 * Drives the "camera flies to city" cinematic — e.g. after the AI Command Center resolves a
 * prompt to a place, it calls `useTwinStore.requestCameraFocus(x, z, distance)` and this
 * component takes it from there. Rather than fighting OrbitControls' dolly/pan API, it computes a
 * fixed destination once per request and lerps `camera.position` + `controls.target` toward it
 * directly every frame; OrbitControls' own per-frame `update()` (already running via its
 * `autoRotate`/damping) picks up these mutations as its new baseline each frame — that's how
 * three.js's OrbitControls is designed to interoperate with external camera moves — so orbiting
 * and auto-rotate keep working seamlessly both during and after the flight.
 */
export function CameraFlyController({ controlsRef }: CameraFlyControllerProps) {
  const request = useTwinStore((s) => s.cameraFocusRequest);
  const handledRequestId = useRef<number | null>(null);
  const arrived = useRef(true);
  const desiredTarget = useRef(new THREE.Vector3());
  const desiredCameraPos = useRef(new THREE.Vector3());

  useEffect(() => {
    if (!request || request.requestId === handledRequestId.current) return;
    handledRequestId.current = request.requestId;
    arrived.current = false;
    desiredTarget.current.set(request.x, 0, request.z);
    desiredCameraPos.current.set(
      request.x + request.distance * 0.55,
      request.distance * 0.62,
      request.z + request.distance * 0.85,
    );
  }, [request]);

  useFrame((state) => {
    if (arrived.current) return;
    const controls = controlsRef.current;
    if (!controls) return;

    controls.target.lerp(desiredTarget.current, LERP_FACTOR);
    state.camera.position.lerp(desiredCameraPos.current, LERP_FACTOR);

    if (
      controls.target.distanceTo(desiredTarget.current) < ARRIVE_EPSILON &&
      state.camera.position.distanceTo(desiredCameraPos.current) < ARRIVE_EPSILON
    ) {
      arrived.current = true;
    }
  });

  return null;
}
