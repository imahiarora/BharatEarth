import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { PLANE_EXTENT } from "@/twin/utils/geo";
import { GRID_BASE, GRID_LINE } from "@/twin/utils/theme";

// Trimmed from 96 to 64 segments (and normals now recompute every other frame, below) to make
// room in the per-frame budget for the new road/river/traffic/tree/particle systems layered on
// top — same wave look, cheaper. This is a performance tune, not a visual redesign.
const SEGMENTS = 64;
const GRID_REPEAT = 44;

let gridTexture: THREE.Texture | null = null;

/** A tiled canvas texture of fine glowing grid lines — the same "engineering grid" motif used by
 * the flat UI's `.bg-mission-grid` pattern, brought into the 3D scene as the ground material. */
function getGridTexture(): THREE.Texture {
  if (gridTexture) return gridTexture;
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = GRID_BASE;
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = GRID_LINE;
  ctx.globalAlpha = 0.35;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, 0.5);
  ctx.lineTo(size, 0.5);
  ctx.moveTo(0.5, 0);
  ctx.lineTo(0.5, size);
  ctx.stroke();
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(GRID_REPEAT, GRID_REPEAT);
  texture.needsUpdate = true;
  gridTexture = texture;
  return texture;
}

/**
 * A procedurally displaced, gently animating ground plane textured as a faintly glowing
 * engineering grid — the 3D scene's "digital twin baseplate" beneath the cityscape and markers.
 * The waviness is a stylistic mission-control abstraction, not real elevation/DEM data.
 */
export function TerrainMesh() {
  const meshRef = useRef<THREE.Mesh>(null);
  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(PLANE_EXTENT * 2.4, PLANE_EXTENT * 2.4, SEGMENTS, SEGMENTS);
    geo.rotateX(-Math.PI / 2);
    return geo;
  }, []);

  const basePositions = useMemo(() => {
    const position = geometry.attributes.position;
    return Float32Array.from(position.array);
  }, [geometry]);

  const frameCount = useRef(0);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const position = meshRef.current.geometry.attributes.position as THREE.BufferAttribute;
    const t = clock.getElapsedTime();

    for (let i = 0; i < position.count; i++) {
      const x = basePositions[i * 3];
      const z = basePositions[i * 3 + 2];
      const distance = Math.sqrt(x * x + z * z);
      const wave =
        Math.sin(distance * 0.35 - t * 0.6) * 0.1 + Math.sin(x * 0.18 + t * 0.25) * Math.cos(z * 0.18) * 0.07;
      const falloff = Math.max(0, 1 - distance / (PLANE_EXTENT * 1.35));
      position.setY(i, wave * falloff);
    }
    position.needsUpdate = true;

    // computeVertexNormals() is the expensive part of this loop — every other frame is visually
    // indistinguishable for a gentle ripple like this, and halves the cost.
    frameCount.current++;
    if (frameCount.current % 2 === 0) {
      meshRef.current.geometry.computeVertexNormals();
    }
  });

  const texture = useMemo(() => getGridTexture(), []);

  return (
    <mesh ref={meshRef} geometry={geometry} receiveShadow>
      <meshStandardMaterial
        map={texture}
        color="#0b1420"
        emissive={GRID_LINE}
        emissiveMap={texture}
        emissiveIntensity={0.55}
        roughness={0.85}
        metalness={0.2}
      />
    </mesh>
  );
}
