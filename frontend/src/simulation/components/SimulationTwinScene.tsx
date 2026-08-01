import { useMemo, useRef, useState, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { OrbitControls, Html, Stars } from "@react-three/drei";
import { EffectComposer, Bloom, GodRays, Vignette } from "@react-three/postprocessing";
import { BlendFunction, KernelSize } from "postprocessing";
import * as THREE from "three";
import { TerrainMesh } from "@/twin/components/TerrainMesh";
import { Cityscape } from "@/twin/components/Cityscape";
import { RoadNetwork } from "@/twin/components/RoadNetwork";
import { RiverSystem } from "@/twin/components/RiverSystem";
import { ParksAndTrees } from "@/twin/components/ParksAndTrees";
import { TrafficSystem } from "@/twin/components/TrafficSystem";
import { projectLatLngToPlane, PLANE_EXTENT } from "@/twin/utils/geo";
import { FOG_COLOR, NIGHT_SKY, SKY_HORIZON, GLOW_BLUE, SUN_CORE } from "@/twin/utils/theme";
import { BASELINE_REACTION, type ReactionLevels } from "@/twin/utils/simulationReaction";
import { mockCities } from "@/twin/mockData";
import { HoloMarkerPanel, type HoloMetrics } from "@/simulation/components/HoloMarkerPanel";
import type { DemoRunPhase } from "@/simulation/hooks/useDemoRun";

const SKY_RADIUS = 200;

/**
 * A cheap gradient sky dome (a big inverted sphere with a vertex-color gradient) instead of the
 * main twin's physically-based `SkyAtmosphere` shader. That shader renders correctly under the
 * main twin's full post-processing stack, but at this scene's steeper, more isometric camera angle
 * it still shows a blown-out white horizon band even with Bloom/Vignette added — this dome gives
 * full, guaranteed-dark control over the exact gradient instead. `toneMapped={false}` keeps it
 * exact regardless of the canvas's exposure setting.
 */
function GradientSky() {
  const geometry = useMemo(() => {
    const geo = new THREE.SphereGeometry(SKY_RADIUS, 24, 16);
    const position = geo.attributes.position;
    const top = new THREE.Color(NIGHT_SKY);
    const horizon = new THREE.Color(SKY_HORIZON);
    const colors = new Float32Array(position.count * 3);
    const scratch = new THREE.Color();
    for (let i = 0; i < position.count; i++) {
      const normalizedY = position.getY(i) / SKY_RADIUS;
      const horizonWeight = Math.pow(Math.max(0, 1 - Math.abs(normalizedY) * 1.6), 2);
      scratch.copy(top).lerp(horizon, horizonWeight);
      colors[i * 3] = scratch.r;
      colors[i * 3 + 1] = scratch.g;
      colors[i * 3 + 2] = scratch.b;
    }
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return geo;
  }, []);

  return (
    <mesh geometry={geometry}>
      <meshBasicMaterial vertexColors side={THREE.BackSide} fog={false} toneMapped={false} depthWrite={false} />
    </mesh>
  );
}

/** Low-elevation "blue hour" sun direction — matches the main twin's `SkyAtmosphere` mood. This is
 * a small hidden emissive sphere purely as `GodRays`' light-shaft source; it doesn't render an
 * actual sky shader (see `GradientSky` above for why), it just needs to be a bright occludable
 * point for the volumetric-rays effect to sample from. */
const SUN_DIRECTION = new THREE.Vector3(-0.62, 0.05, -0.68).normalize();
const SUN_MESH_DISTANCE = 110;
const SUN_MESH_POSITION = SUN_DIRECTION.clone().multiplyScalar(SUN_MESH_DISTANCE).toArray() as [
  number,
  number,
  number,
];

/** A handful of the app's realistic mock cities — this preview is purely illustrative chrome for
 * the Simulation page, so it never depends on any live fetch and can never surface a network
 * error; there's simply no network call for it to fail. */
const PREVIEW_CITIES = mockCities;

const RUNNING_REACTION: ReactionLevels = { ...BASELINE_REACTION, energy: 0.95, traffic: 0.65, green: 0.5 };
const DONE_REACTION: ReactionLevels = { ...BASELINE_REACTION, energy: 0.7, traffic: 0.45, green: 0.55 };
/** Faster settle than the main twin's `SceneReactionController` (~2.5s vs ~5s) — a small preview
 * scene benefits from reading as more immediately responsive to the run starting/finishing. */
const REACTION_RATE = 1.2;

const REST_CAMERA_DISTANCE = 24;
const RUN_CAMERA_DISTANCE = 15;
const CAMERA_ZOOM_LERP = 0.012;

const ringColor = new THREE.Color(GLOW_BLUE);
const doneRingColor = new THREE.Color("#34D399");

interface SimulationTwinSceneProps {
  phase: DemoRunPhase;
  metrics: HoloMetrics | null;
  reduceMotion: boolean;
}

/**
 * A companion to the app's main persistent digital twin (`DigitalTwinViewport`) — the same
 * procedural building/road/tree/river/traffic building blocks reused as-is, scaled down to a
 * handful of cities and mounted in its own `<Canvas>` embedded in the Simulation page. Adds a
 * trimmed bloom + volumetric god-rays + vignette post-processing stack (skipping the main twin's
 * costlier SSAO/depth-of-field) for a "premium" glow at a fraction of the full twin's per-frame
 * cost — small canvas, small post-processing budget.
 */
export function SimulationTwinScene({ phase, metrics, reduceMotion }: SimulationTwinSceneProps) {
  const reactionRef = useRef<ReactionLevels>({ ...BASELINE_REACTION });
  const sunRef = useRef<THREE.Mesh>(null);
  const [sunReady, setSunReady] = useState(false);
  const ringRef = useRef<THREE.Mesh>(null);
  const ringMatRef = useRef<THREE.MeshBasicMaterial>(null);

  useEffect(() => setSunReady(true), []);

  const cityCentroid = useMemo(() => {
    const points = PREVIEW_CITIES.map((c) => projectLatLngToPlane(c.latitude, c.longitude));
    const x = points.reduce((sum, p) => sum + p.x, 0) / points.length;
    const z = points.reduce((sum, p) => sum + p.z, 0) / points.length;
    return { x, z };
  }, []);

  useFrame(({ camera }, delta) => {
    // Buildings/roads/trees "animate infrastructure changes" — ramp the shared reaction levels
    // toward an active state while a run is in progress, settle toward a calmer-but-improved state
    // once it's done, and rest at baseline otherwise. Same exponential-damping technique as the
    // main twin's `SceneReactionController`, just phase-driven here instead of metric-driven.
    const current = reactionRef.current;
    const target = phase === "running" ? RUNNING_REACTION : phase === "done" ? DONE_REACTION : BASELINE_REACTION;
    const smoothing = reduceMotion ? 1 : 1 - Math.exp(-delta * REACTION_RATE);
    current.traffic += (target.traffic - current.traffic) * smoothing;
    current.pollution += (target.pollution - current.pollution) * smoothing;
    current.flood += (target.flood - current.flood) * smoothing;
    current.heat += (target.heat - current.heat) * smoothing;
    current.green += (target.green - current.green) * smoothing;
    current.energy += (target.energy - current.energy) * smoothing;

    // Camera "slowly zooms" while a simulation runs: rescale the camera's distance from the origin
    // along its current direction every frame. `OrbitControls`' own per-frame `update()` (driving
    // `autoRotate` below) only ever changes the *angle* around the target, never the radius, so
    // this coexists with it the same way `CameraFlyController` documents for the main twin —
    // external position mutations become the new baseline for the next frame's rotation.
    if (!reduceMotion) {
      const distance = camera.position.length();
      if (distance > 0.001) {
        const targetDistance = phase === "idle" ? REST_CAMERA_DISTANCE : RUN_CAMERA_DISTANCE;
        const nextDistance = THREE.MathUtils.lerp(distance, targetDistance, CAMERA_ZOOM_LERP);
        camera.position.multiplyScalar(nextDistance / distance);
      }
    }

    // "Highlight the selected region" — a pulsing ground ring at the city cluster, azure while
    // running (actively projecting), settling to green once done (a favorable outcome), invisible
    // at rest so the calm scene doesn't stay lit up between runs.
    if (ringRef.current && ringMatRef.current) {
      const targetOpacity = phase === "idle" ? 0 : phase === "running" ? 0.55 : 0.35;
      const t = 1 - Math.exp(-delta * 3);
      ringMatRef.current.opacity += (targetOpacity - ringMatRef.current.opacity) * t;
      ringMatRef.current.color.lerp(phase === "done" ? doneRingColor : ringColor, reduceMotion ? 1 : t);
      const pulse = reduceMotion ? 1 : 1 + Math.sin(performance.now() * 0.0015) * (phase === "running" ? 0.06 : 0.02);
      ringRef.current.scale.setScalar(pulse);
    }
  });

  return (
    <>
      <color attach="background" args={[NIGHT_SKY]} />
      <fogExp2 attach="fog" args={[FOG_COLOR, 0.024]} />

      <ambientLight intensity={0.42} color="#4a6fa0" />
      <hemisphereLight args={["#3dd6f5", "#050a14", 0.3]} />
      <directionalLight
        position={[-14, 17, -14]}
        intensity={1.1}
        color="#dbeeff"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-PLANE_EXTENT}
        shadow-camera-right={PLANE_EXTENT}
        shadow-camera-top={PLANE_EXTENT}
        shadow-camera-bottom={-PLANE_EXTENT}
        shadow-camera-near={1}
        shadow-camera-far={60}
        shadow-bias={-0.0015}
      />

      <GradientSky />
      <Stars radius={90} depth={50} count={700} factor={2} fade speed={reduceMotion ? 0 : 0.3} />

      {/* Hidden emissive sun sphere — `GodRays`' occluder/light source below. Small and
          saturated-blue on purpose: at this size/brightness it stays a directional glint even
          under bloom, instead of blowing out into a white wash across the sky. */}
      <mesh ref={sunRef} position={SUN_MESH_POSITION}>
        <sphereGeometry args={[1.4, 16, 16]} />
        <meshBasicMaterial color={SUN_CORE} toneMapped={false} />
      </mesh>

      <TerrainMesh />
      <RiverSystem reduceMotion={reduceMotion} />
      <RoadNetwork cities={PREVIEW_CITIES} reactionRef={reactionRef} />
      <ParksAndTrees cities={PREVIEW_CITIES} reduceMotion={reduceMotion} reactionRef={reactionRef} />
      <TrafficSystem cities={PREVIEW_CITIES} reduceMotion={reduceMotion} reactionRef={reactionRef} />
      <Cityscape cities={PREVIEW_CITIES} reactionRef={reactionRef} />

      {/* Region-highlight ring, ground-level at the city cluster's centroid. */}
      <mesh ref={ringRef} position={[cityCentroid.x, 0.05, cityCentroid.z]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.4, 3.7, 64]} />
        <meshBasicMaterial ref={ringMatRef} color={GLOW_BLUE} transparent opacity={0} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>

      {metrics && phase !== "idle" && (
        <Html position={[cityCentroid.x, 5.4, cityCentroid.z]} center distanceFactor={13} zIndexRange={[10, 0]}>
          <HoloMarkerPanel metrics={metrics} live={phase === "running"} />
        </Html>
      )}

      <OrbitControls
        makeDefault
        enableRotate={false}
        enablePan={false}
        enableZoom={false}
        enableDamping
        dampingFactor={0.08}
        autoRotate={!reduceMotion}
        autoRotateSpeed={0.4}
      />

      {!reduceMotion && (
        <EffectComposer multisampling={0}>
          <Bloom intensity={0.4} luminanceThreshold={0.42} luminanceSmoothing={0.25} mipmapBlur radius={0.65} />
          {sunReady && sunRef.current ? (
            <GodRays
              sun={sunRef as React.MutableRefObject<THREE.Mesh>}
              blendFunction={BlendFunction.SCREEN}
              samples={30}
              density={0.65}
              decay={0.92}
              weight={0.2}
              exposure={0.13}
              clampMax={0.82}
              kernelSize={KernelSize.SMALL}
              blur
            />
          ) : (
            <></>
          )}
          <Vignette eskil={false} offset={0.2} darkness={0.7} />
        </EffectComposer>
      )}
    </>
  );
}
