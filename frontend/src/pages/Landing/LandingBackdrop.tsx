import { useMemo } from "react";
import { motion } from "framer-motion";

/**
 * Purely decorative, Landing-page-only backdrop: slow-drifting gradient
 * mesh orbs plus a field of faint floating particles. No logic, no data,
 * no routing — safe to render behind any section with `absolute inset-0`.
 */

interface Particle {
  id: number;
  left: string;
  top: string;
  size: number;
  duration: number;
  delay: number;
  hue: "saffron" | "azure";
}

function useParticles(count: number): Particle[] {
  return useMemo(
    () =>
      Array.from({ length: count }, (_, id) => ({
        id,
        left: `${Math.random() * 100}%`,
        top: `${Math.random() * 100}%`,
        size: 2 + Math.random() * 3,
        duration: 10 + Math.random() * 14,
        delay: Math.random() * -20,
        hue: Math.random() > 0.5 ? "saffron" : "azure",
      })),
    [count]
  );
}

export function LandingBackdrop({ particleCount = 26 }: { particleCount?: number }) {
  const particles = useParticles(particleCount);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {/* Premium gradient mesh — two slow-breathing colour fields */}
      <motion.div
        className="absolute -left-1/4 -top-40 h-[560px] w-[560px] rounded-full bg-[radial-gradient(circle,rgba(255,140,59,0.16)_0%,rgba(255,140,59,0)_70%)] blur-3xl"
        animate={{ x: [0, 40, -10, 0], y: [0, 30, -20, 0], opacity: [0.6, 0.9, 0.6] }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute -right-1/4 top-24 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(61,214,245,0.13)_0%,rgba(61,214,245,0)_70%)] blur-3xl"
        animate={{ x: [0, -30, 20, 0], y: [0, -25, 15, 0], opacity: [0.5, 0.8, 0.5] }}
        transition={{ duration: 26, repeat: Infinity, ease: "easeInOut", delay: 2 }}
      />
      <motion.div
        className="absolute left-1/3 top-[520px] h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(255,140,59,0.08)_0%,rgba(255,140,59,0)_70%)] blur-3xl"
        animate={{ x: [0, 25, -25, 0], opacity: [0.4, 0.65, 0.4] }}
        transition={{ duration: 30, repeat: Infinity, ease: "easeInOut", delay: 4 }}
      />

      {/* Floating particles */}
      {particles.map((p) => (
        <motion.span
          key={p.id}
          className={
            "absolute rounded-full " +
            (p.hue === "saffron" ? "bg-saffron-300/50" : "bg-azure-300/50")
          }
          style={{ left: p.left, top: p.top, width: p.size, height: p.size }}
          animate={{
            y: [0, -22, 0],
            x: [0, 10, 0],
            opacity: [0.15, 0.7, 0.15],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}
