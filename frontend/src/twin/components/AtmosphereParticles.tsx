import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { PLANE_EXTENT } from "@/twin/utils/geo";
import { mulberry32 } from "@/twin/utils/random";
import { PARTICLE_GLOW } from "@/twin/utils/theme";

const PARTICLE_COUNT = 380;
const MAX_HEIGHT = 4.5;
const MIN_HEIGHT = 0.3;

let particleTexture: THREE.Texture | null = null;

function getParticleTexture(): THREE.Texture {
  if (particleTexture) return particleTexture;
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.4, "rgba(255,255,255,0.5)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  particleTexture = texture;
  return texture;
}

interface ParticleDrift {
  speed: number;
  driftX: number;
  driftZ: number;
  phase: number;
}

/** A single low-cost `THREE.Points` field of soft embers/dust drifting slowly upward through the
 * city — one draw call regardless of particle count. Positions are updated on the CPU each frame,
 * which is cheap at this count (a few hundred points). */
interface AtmosphereParticlesProps {
  reduceMotion: boolean;
}

export function AtmosphereParticles({ reduceMotion }: AtmosphereParticlesProps) {
  const pointsRef = useRef<THREE.Points>(null);
  const texture = useMemo(() => getParticleTexture(), []);

  const { positions, drifts } = useMemo(() => {
    const rand = mulberry32(1337);
    const pos = new Float32Array(PARTICLE_COUNT * 3);
    const d: ParticleDrift[] = [];

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      pos[i * 3] = (rand() - 0.5) * PLANE_EXTENT * 1.8;
      pos[i * 3 + 1] = MIN_HEIGHT + rand() * (MAX_HEIGHT - MIN_HEIGHT);
      pos[i * 3 + 2] = (rand() - 0.5) * PLANE_EXTENT * 1.8;
      d.push({
        speed: 0.05 + rand() * 0.1,
        driftX: (rand() - 0.5) * 0.05,
        driftZ: (rand() - 0.5) * 0.05,
        phase: rand() * Math.PI * 2,
      });
    }
    return { positions: pos, drifts: d };
  }, []);

  useFrame(({ clock }, delta) => {
    if (reduceMotion) return;
    const points = pointsRef.current;
    if (!points) return;
    const position = points.geometry.attributes.position as THREE.BufferAttribute;
    const t = clock.getElapsedTime();

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const drift = drifts[i];
      let y = position.getY(i) + drift.speed * delta;
      if (y > MAX_HEIGHT) y = MIN_HEIGHT;
      position.setY(i, y);
      position.setX(i, position.getX(i) + Math.sin(t * 0.3 + drift.phase) * drift.driftX * delta);
      position.setZ(i, position.getZ(i) + Math.cos(t * 0.3 + drift.phase) * drift.driftZ * delta);
    }
    position.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        map={texture}
        color={PARTICLE_GLOW}
        size={0.05}
        transparent
        opacity={0.5}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  );
}
