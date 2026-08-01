import { Suspense, useEffect, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Environment, OrbitControls, SoftShadows, Stars } from "@react-three/drei";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { TerrainMesh } from "@/twin/components/TerrainMesh";
import { Cityscape } from "@/twin/components/Cityscape";
import { SkyAtmosphere } from "@/twin/components/SkyAtmosphere";
import { RoadNetwork } from "@/twin/components/RoadNetwork";
import { MetroSystem } from "@/twin/components/MetroSystem";
import { RiverSystem } from "@/twin/components/RiverSystem";
import { ParksAndTrees } from "@/twin/components/ParksAndTrees";
import { StreetFurniture } from "@/twin/components/StreetFurniture";
import { TrafficSystem } from "@/twin/components/TrafficSystem";
import { Skyflock } from "@/twin/components/Skyflock";
import { AtmosphereParticles } from "@/twin/components/AtmosphereParticles";
import { EnergyInfrastructure } from "@/twin/components/EnergyInfrastructure";
import { FloodOverlay } from "@/twin/components/FloodOverlay";
import { SceneReactionController } from "@/twin/components/SceneReactionController";
import { PostFX } from "@/twin/components/PostFX";
import { RegionMarkers } from "@/twin/components/RegionMarkers";
import { CityMarkers } from "@/twin/components/CityMarkers";
import { HoloCityAnchor } from "@/twin/components/holo/HoloCityAnchor";
import { CameraFlyController } from "@/twin/components/CameraFlyController";
import { PLANE_EXTENT } from "@/twin/utils/geo";
import { FOG_COLOR, NIGHT_SKY, GLOW_BLUE, GLOW_AMBER, SKY_HORIZON, HAZE_TINT, HEAT_TINT } from "@/twin/utils/theme";
import { BASELINE_REACTION, type ReactionLevels } from "@/twin/utils/simulationReaction";
import type { Region, City } from "@/twin/types";

const BASE_FOG_DENSITY = 0.018;
const scratchFogColor = new THREE.Color();
const scratchHaze = new THREE.Color(HAZE_TINT);
const scratchHeat = new THREE.Color(HEAT_TINT);
const scratchBaseFog = new THREE.Color(FOG_COLOR);

interface TwinSceneProps {
  regions: Region[];
  cities: City[];
  showRegions: boolean;
  showCities: boolean;
  selectedRegionId: string | null;
  selectedCityId: string | null;
  onSelectRegion: (region: Region) => void;
  onSelectCity: (city: City) => void;
  reduceMotion: boolean;
}

export function TwinScene({
  regions,
  cities,
  showRegions,
  showCities,
  selectedRegionId,
  selectedCityId,
  onSelectRegion,
  onSelectCity,
  reduceMotion,
}: TwinSceneProps) {
  const sunRef = useRef<THREE.Mesh>(null);
  const orbitControlsRef = useRef<OrbitControlsImpl>(null);
  const [sunReady, setSunReady] = useState(false);

  // The sun mesh mounts as a Canvas-tree ref, which doesn't itself trigger a re-render — this
  // effect forces the one extra render PostFX's GodRays needs once `sunRef.current` is populated.
  useEffect(() => setSunReady(true), []);

  // Shared, mutable simulation-reaction state — smoothed once per frame by
  // `SceneReactionController` and read directly (no React re-renders) by every reactive
  // subsystem below. Cloned from BASELINE_REACTION so we never mutate the shared constant.
  const reactionRef = useRef<ReactionLevels>({ ...BASELINE_REACTION });
  const fogRef = useRef<THREE.FogExp2>(null);

  useFrame(() => {
    const fog = fogRef.current;
    if (!fog) return;
    const { pollution, heat, flood } = reactionRef.current;

    fog.density = BASE_FOG_DENSITY + pollution * 0.035 + flood * 0.02;

    scratchFogColor.copy(scratchBaseFog);
    scratchFogColor.lerp(scratchHaze, Math.min(1, pollution));
    scratchFogColor.lerp(scratchHeat, Math.min(1, heat) * 0.5);
    fog.color.copy(scratchFogColor);
  });

  return (
    <>
      <color attach="background" args={[NIGHT_SKY]} />
      <fogExp2 ref={fogRef} attach="fog" args={[FOG_COLOR, BASE_FOG_DENSITY]} />

      <SceneReactionController reactionRef={reactionRef} />

      <SoftShadows size={18} samples={12} focus={0.6} />

      <ambientLight intensity={0.4} color="#4a6fa0" />
      <hemisphereLight args={["#3dd6f5", "#050a14", 0.35]} />
      <directionalLight
        position={[-22, 26, -24]}
        intensity={1.15}
        color="#dbeeff"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-PLANE_EXTENT * 1.3}
        shadow-camera-right={PLANE_EXTENT * 1.3}
        shadow-camera-top={PLANE_EXTENT * 1.3}
        shadow-camera-bottom={-PLANE_EXTENT * 1.3}
        shadow-camera-near={1}
        shadow-camera-far={90}
        shadow-bias={-0.0015}
      />
      <pointLight position={[0, 6, 0]} intensity={0.5} color="#ff8c3b" distance={30} />

      <Suspense fallback={null}>
        <Stars radius={90} depth={50} count={1400} factor={2} fade speed={0.3} />
        <SkyAtmosphere sunRef={sunRef} reduceMotion={reduceMotion} />

        {/* Procedural image-based lighting/reflections — a few emissive shapes rendered into a
            small cubemap, not an external HDRI fetch, so building facades and water have plausible
            ambient reflections without any network dependency. */}
        <Environment resolution={64} background={false}>
          <mesh scale={30}>
            <sphereGeometry args={[1, 16, 16]} />
            <meshBasicMaterial color={SKY_HORIZON} side={THREE.BackSide} />
          </mesh>
          <mesh position={[0, 10, -12]}>
            <sphereGeometry args={[4, 8, 8]} />
            <meshBasicMaterial color={GLOW_BLUE} />
          </mesh>
          <mesh position={[12, 3, 10]}>
            <sphereGeometry args={[2.5, 8, 8]} />
            <meshBasicMaterial color={GLOW_AMBER} />
          </mesh>
        </Environment>
      </Suspense>

      <TerrainMesh />
      <RiverSystem reduceMotion={reduceMotion} />
      <RoadNetwork cities={cities} reactionRef={reactionRef} />
      <MetroSystem cities={cities} reduceMotion={reduceMotion} />
      <ParksAndTrees cities={cities} reduceMotion={reduceMotion} reactionRef={reactionRef} />
      <StreetFurniture cities={cities} />
      <TrafficSystem cities={cities} reduceMotion={reduceMotion} reactionRef={reactionRef} />
      <Skyflock cities={cities} reduceMotion={reduceMotion} />
      <AtmosphereParticles reduceMotion={reduceMotion} />
      <EnergyInfrastructure cities={cities} reactionRef={reactionRef} />
      <FloodOverlay reactionRef={reactionRef} />
      <Cityscape cities={cities} reactionRef={reactionRef} />

      {showRegions && (
        <RegionMarkers regions={regions} selectedId={selectedRegionId} onSelect={onSelectRegion} />
      )}
      {showCities && <CityMarkers cities={cities} selectedId={selectedCityId} onSelect={onSelectCity} />}

      <HoloCityAnchor cities={cities} />

      {/*
       * No `target={[0, 0, 0]}` prop here on purpose: a plain array literal is a new reference
       * every render, and drei's OrbitControls forwards it straight to a `<primitive>`, so R3F
       * would re-apply (and snap) `controls.target` back to it on every re-render of this
       * component — fighting `CameraFlyController`'s per-frame lerp the moment anything else
       * (e.g. a new city selection) also re-renders `TwinScene`. Omitting it is equivalent: THREE's
       * OrbitControls already defaults `target` to the origin on construction.
       */}
      <OrbitControls
        ref={orbitControlsRef}
        makeDefault
        enableDamping
        dampingFactor={0.08}
        minDistance={8}
        maxDistance={PLANE_EXTENT * 2.4}
        maxPolarAngle={Math.PI / 2.15}
        minPolarAngle={Math.PI / 8}
        autoRotate={!reduceMotion}
        autoRotateSpeed={0.15}
      />
      <CameraFlyController controlsRef={orbitControlsRef} />

      <PostFX sunRef={sunRef} sunReady={sunReady} enabled={!reduceMotion} />
    </>
  );
}
