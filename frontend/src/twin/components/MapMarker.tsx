import { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";

export interface MapMarkerProps {
  position: [number, number, number];
  color: string;
  height: number;
  radius: number;
  label: string;
  sublabel?: string;
  onSelect?: () => void;
  isSelected?: boolean;
}

let sharedGlowTexture: THREE.Texture | null = null;

/**
 * Lazily builds a single soft radial-gradient texture shared by every marker's glow sprite.
 * Generated once on the client (canvas isn't available during SSR/build) and cached at module
 * scope so hundreds of markers don't each allocate their own canvas/texture.
 */
function getGlowTexture(): THREE.Texture {
  if (sharedGlowTexture) return sharedGlowTexture;
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.35, "rgba(255,255,255,0.55)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  sharedGlowTexture = texture;
  return texture;
}

/**
 * A vertical glowing pin with a floating, always-facing-camera label. Reads as "live" telemetry
 * via three coordinated animations: a soft additive glow halo that breathes behind the pin head,
 * a looping radar-style pulse ring that expands and fades on the ground beneath every marker, and
 * a brighter double selection ring that spins slowly around the active marker only. Hovering
 * enlarges the pin and reveals the label; selection keeps the label pinned open.
 */
export function MapMarker({
  position,
  color,
  height,
  radius,
  label,
  sublabel,
  onSelect,
  isSelected,
}: MapMarkerProps) {
  const pinRef = useRef<THREE.Group>(null);
  const glowRef = useRef<THREE.Sprite>(null);
  const pulseRingRef = useRef<THREE.Mesh>(null);
  const selectionRingRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const showLabel = hovered || isSelected;
  const glowTexture = useMemo(() => getGlowTexture(), []);

  // Deterministic per-marker phase offset (derived from position) so dozens of pulses on screen
  // don't all beat in lockstep.
  const phase = useMemo(
    () => ((position[0] * 12.9898 + position[2] * 78.233) % 1) * Math.PI * 2,
    [position],
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    if (pinRef.current) {
      const bodyPulse = 1 + Math.sin(t * 2.2 + phase) * 0.06;
      const targetScale = hovered || isSelected ? 1.35 : bodyPulse;
      pinRef.current.scale.setScalar(THREE.MathUtils.lerp(pinRef.current.scale.x, targetScale, 0.15));
    }

    if (glowRef.current) {
      const glowBreath = 0.85 + Math.sin(t * 2.2 + phase) * 0.15;
      const glowScale = radius * (isSelected ? 7.5 : hovered ? 6.5 : 5) * glowBreath;
      glowRef.current.scale.setScalar(glowScale);
      const material = glowRef.current.material as THREE.SpriteMaterial;
      const baseOpacity = isSelected ? 0.85 : hovered ? 0.7 : 0.42;
      material.opacity = baseOpacity + Math.sin(t * 2.2 + phase) * 0.08;
    }

    if (pulseRingRef.current) {
      const cycle = (t * 0.55 + phase / (Math.PI * 2)) % 1;
      pulseRingRef.current.scale.setScalar(0.5 + cycle * 3);
      const material = pulseRingRef.current.material as THREE.MeshBasicMaterial;
      material.opacity = (1 - cycle) * (isSelected ? 0.55 : 0.4);
    }

    if (selectionRingRef.current) {
      selectionRingRef.current.rotation.z += 0.012;
    }
  });

  return (
    <group
      position={position}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        setHovered(false);
        document.body.style.cursor = "auto";
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect?.();
      }}
    >
      {/* Ground-level radar ping: loops continuously on every marker to read as live telemetry */}
      <mesh ref={pulseRingRef} position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[radius * 1.3, radius * 1.75, 40]} />
        <meshBasicMaterial color={color} transparent opacity={0} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>

      {/* Selection ring: a brighter, slowly spinning double ring, only present on the active marker */}
      {isSelected && (
        <group ref={selectionRingRef} position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <mesh>
            <ringGeometry args={[radius * 2.4, radius * 2.7, 48]} />
            <meshBasicMaterial color={color} transparent opacity={0.9} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 6]}>
            <ringGeometry args={[radius * 3.1, radius * 3.25, 48, 1, 0, Math.PI * 1.4]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.65} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
        </group>
      )}

      <group ref={pinRef}>
        {/* Soft additive glow halo behind the pin head; always faces the camera as a sprite */}
        <sprite ref={glowRef} position={[0, height, 0]}>
          <spriteMaterial
            map={glowTexture}
            color={color}
            transparent
            opacity={0.5}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>

        <mesh position={[0, height / 2, 0]}>
          <cylinderGeometry args={[radius * 0.15, radius * 0.3, height, 8]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={isSelected ? 1.4 : 0.7} />
        </mesh>
        <mesh position={[0, height, 0]}>
          <sphereGeometry args={[radius, 16, 16]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={isSelected ? 1.6 : 0.9} />
        </mesh>
      </group>

      {showLabel && (
        <Html position={[0, height + radius * 3, 0]} center distanceFactor={22} occlude>
          <div className="pointer-events-none select-none whitespace-nowrap rounded-sm border border-white/10 bg-surface/90 px-2.5 py-1.5 font-mono text-2xs uppercase tracking-widest2 text-ink-primary shadow-panel backdrop-blur-md">
            {label}
            {sublabel && <span className="ml-1.5 text-ink-tertiary">{sublabel}</span>}
          </div>
        </Html>
      )}
    </group>
  );
}
