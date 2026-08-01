import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Sky } from "@react-three/drei";
import * as THREE from "three";
import { SUN_CORE } from "@/twin/utils/theme";

/**
 * Direction toward the sun — near the horizon (small Y) for a deep "blue hour" mood rather than
 * midday haze. Keep Y small: pushing it higher brightens/whitens the physical sky dome fast.
 */
const SUN_DIRECTION = new THREE.Vector3(-0.62, 0.05, -0.68).normalize();
const SUN_MESH_DISTANCE = 110;
const CLOUD_COUNT = 14;

let cloudTexture: THREE.Texture | null = null;

/** Soft radial-gradient blob, reused as a billboard sprite for drifting cloud puffs — fully
 * procedural (no network fetch), matching the technique already used for marker glow sprites. */
function getCloudTexture(): THREE.Texture {
  if (cloudTexture) return cloudTexture;
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, "rgba(220,235,245,0.9)");
  gradient.addColorStop(0.45, "rgba(180,210,230,0.45)");
  gradient.addColorStop(1, "rgba(180,210,230,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  cloudTexture = texture;
  return texture;
}

interface CloudPuff {
  x: number;
  y: number;
  z: number;
  scale: number;
  speed: number;
  opacity: number;
}

interface SkyAtmosphereProps {
  /** Ref to the hidden emissive "sun" mesh, shared with PostFX's GodRays occluder. */
  sunRef: React.RefObject<THREE.Mesh>;
  reduceMotion: boolean;
}

/**
 * Composes the dynamic sky, drifting clouds, and the god-rays light source. Deliberately avoids
 * drei's `<Clouds>`/`<Cloud>` (which defaults to fetching a sprite PNG from an external CDN) —
 * clouds here are procedural billboard sprites, consistent with the rest of the scene.
 */
export function SkyAtmosphere({ sunRef, reduceMotion }: SkyAtmosphereProps) {
  const cloudGroupRef = useRef<THREE.Group>(null);
  const texture = useMemo(() => getCloudTexture(), []);

  const puffs = useMemo<CloudPuff[]>(() => {
    const rand = (() => {
      let seed = 42;
      return () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };
    })();

    return Array.from({ length: CLOUD_COUNT }, () => ({
      x: (rand() - 0.5) * 140,
      y: 22 + rand() * 14,
      z: (rand() - 0.5) * 140,
      scale: 14 + rand() * 22,
      speed: 0.15 + rand() * 0.35,
      opacity: 0.12 + rand() * 0.16,
    }));
  }, []);

  useFrame((_, delta) => {
    if (reduceMotion || !cloudGroupRef.current) return;
    for (const child of cloudGroupRef.current.children) {
      child.position.x += delta * 0.6;
      if (child.position.x > 90) child.position.x = -90;
    }
  });

  const sunPositionForShader = useMemo(() => SUN_DIRECTION.clone().multiplyScalar(1000).toArray(), []);
  const sunMeshPosition = useMemo(
    () => SUN_DIRECTION.clone().multiplyScalar(SUN_MESH_DISTANCE).toArray() as [number, number, number],
    [],
  );

  return (
    <>
      <Sky
        distance={450000}
        sunPosition={sunPositionForShader}
        turbidity={2}
        rayleigh={3.4}
        mieCoefficient={0.004}
        mieDirectionalG={0.8}
      />

      {/* Hidden emissive sun sphere — the actual light-source mesh GodRays occludes/samples from.
          Small and saturated-blue on purpose: at this size/brightness it stays a directional glint
          even under bloom, instead of blowing out into a white wash across the sky. */}
      <mesh ref={sunRef} position={sunMeshPosition}>
        <sphereGeometry args={[1.4, 16, 16]} />
        <meshBasicMaterial color={SUN_CORE} toneMapped={false} />
      </mesh>

      <group ref={cloudGroupRef}>
        {puffs.map((p, i) => (
          <sprite key={i} position={[p.x, p.y, p.z]} scale={[p.scale, p.scale * 0.4, 1]}>
            <spriteMaterial
              map={texture}
              transparent
              opacity={p.opacity}
              depthWrite={false}
              fog={false}
            />
          </sprite>
        ))}
      </group>
    </>
  );
}
