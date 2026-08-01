import * as THREE from "three";
import {
  EffectComposer,
  Bloom,
  ChromaticAberration,
  DepthOfField,
  GodRays,
  HueSaturation,
  SSAO,
  Vignette,
} from "@react-three/postprocessing";
import { BlendFunction, KernelSize } from "postprocessing";
import { useSimulationSceneStore } from "@/store";

const HEAT_THRESHOLD = 0.4;

interface PostFXProps {
  sunRef: React.RefObject<THREE.Mesh>;
  /** True once the sun mesh has mounted and `sunRef.current` is populated — refs don't trigger
   * re-renders on their own, so this drives the one extra render GodRays needs to appear. */
  sunReady: boolean;
  enabled: boolean;
}

/**
 * The post-processing stack that gives the scene its "ambient bloom / volumetric light / depth of
 * field" feel. This is the single biggest performance cost in the twin viewport — three effects
 * stacked on top of instanced geometry — so it's fully disableable via `enabled` (wired to
 * `prefers-reduced-motion` and can be extended to a manual quality toggle later).
 */
export function PostFX({ sunRef, sunReady, enabled }: PostFXProps) {
  // Throttled (~10Hz) store value, not the raw per-frame ref — a "heatwave" color-grade doesn't
  // need 60fps precision, and reading it here (rather than in a `useFrame`) lets it participate
  // in the same conditional-array-of-effects pattern GodRays already uses.
  const heat = useSimulationSceneStore((s) => s.current.heat);

  if (!enabled) return null;

  // EffectComposer's children typing requires actual elements (no `false`/`null` in the mix), so
  // the conditional GodRays effect is built up as a filtered array rather than inline `&&` JSX.
  // SSAO goes first so it darkens contact points (buildings/pillars/trees meeting the ground)
  // before Bloom picks up any highlights, rather than after.
  const effects: React.ReactElement[] = [
    <SSAO
      key="ssao"
      radius={0.12}
      intensity={0.55}
      luminanceInfluence={0.4}
      bias={0.035}
      worldDistanceThreshold={0.6}
      worldDistanceFalloff={0.15}
      worldProximityThreshold={0.08}
      worldProximityFalloff={0.04}
      resolutionScale={0.75}
    />,
    <Bloom key="bloom" intensity={0.4} luminanceThreshold={0.45} luminanceSmoothing={0.25} mipmapBlur radius={0.7} />,
    <DepthOfField key="dof" focusDistance={0.012} focalLength={0.045} bokehScale={2.4} />,
  ];

  if (sunReady && sunRef.current) {
    effects.push(
      <GodRays
        key="godrays"
        sun={sunRef as React.MutableRefObject<THREE.Mesh>}
        blendFunction={BlendFunction.SCREEN}
        samples={40}
        density={0.7}
        decay={0.92}
        weight={0.22}
        exposure={0.15}
        clampMax={0.85}
        kernelSize={KernelSize.SMALL}
        blur
      />,
    );
  }

  if (heat > HEAT_THRESHOLD) {
    // "Heat distortion," approximated: a subtle radial chromatic aberration plus a warm hue/
    // saturation shift, scaling with how far past the threshold `heat` is. Not a true refractive
    // heat-haze shader (that needs custom GLSL) — flagged as a deliberate scoping choice.
    const strength = Math.min(1, (heat - HEAT_THRESHOLD) / (1 - HEAT_THRESHOLD));
    effects.push(
      <ChromaticAberration
        key="heat-aberration"
        offset={new THREE.Vector2(0.0009 * strength, 0.0006 * strength)}
        radialModulation
        modulationOffset={0.3}
      />,
      <HueSaturation key="heat-grade" hue={0} saturation={-0.15 * strength} />,
    );
  }

  effects.push(<Vignette key="vignette" eskil={false} offset={0.15} darkness={0.65} />);

  return (
    <EffectComposer multisampling={0} enableNormalPass>
      {effects}
    </EffectComposer>
  );
}
