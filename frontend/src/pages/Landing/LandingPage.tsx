import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Satellite, Sparkles } from "lucide-react";
import { NAV_ITEMS } from "@/layout/navItems";
import { APP_NAME, APP_TAGLINE, PLATFORM_ROOT } from "@/lib/constants";
import { useClock } from "@/hooks";
import { formatISTClock, formatMissionDate } from "@/lib/utils";
import { GlassCard } from "@/components/ui";
import { staggerContainer, staggerItem, fadeIn, EASE_OUT_EXPO } from "@/components/motion/variants";
import { LandingBackdrop } from "./LandingBackdrop";

const PLATFORM_FACTS = [
  { label: "Regions modelled", value: "28 states · 8 UTs" },
  { label: "Architecture", value: "Postgres + Redis backed" },
  { label: "Access", value: "Public read, role-gated writes" },
] as const;

export function LandingPage() {
  const now = useClock();
  const moduleItems = NAV_ITEMS.filter((item) => item.id !== "command-center");

  return (
    <div className="bg-mission-grid relative min-h-dvh w-full overflow-x-hidden bg-void">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[1000px] bg-radial-fade" />

      {/* Public navigation */}
      <header className="glass-nav sticky top-0 z-40">
        <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between px-5 sm:px-8">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-md border border-white/10 bg-gradient-to-br from-saffron-500/25 via-saffron-500/10 to-transparent">
              <Satellite className="h-4 w-4 text-saffron-300" strokeWidth={1.75} />
            </div>
            <span className="font-display text-sm tracking-tight text-ink-primary">{APP_NAME}</span>
          </div>

          <nav className="hidden items-center gap-8 text-sm text-ink-secondary md:flex">
            <a href="#modules" className="transition-colors duration-200 hover:text-ink-primary">
              Modules
            </a>
            <a href="#platform" className="transition-colors duration-200 hover:text-ink-primary">
              Platform
            </a>
          </nav>

          <Link
            to={PLATFORM_ROOT}
            className="group inline-flex h-9 items-center gap-1.5 rounded-sm bg-gradient-to-r from-saffron-500 to-saffron-600 px-4 text-sm font-medium text-void shadow-glow-saffron transition-all duration-200 hover:shadow-[0_0_0_1px_rgba(255,140,59,0.4),0_0_32px_-4px_rgba(255,140,59,0.65)]"
          >
            Enter Platform
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" strokeWidth={2} />
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative mx-auto flex max-w-[1400px] flex-col items-center overflow-hidden px-5 pb-32 pt-24 text-center sm:px-8 sm:pt-36">
        <LandingBackdrop particleCount={22} />

        <motion.div
          initial="initial"
          animate="animate"
          variants={fadeIn}
          className="glass-panel relative inline-flex items-center gap-2 rounded-full px-4 py-1.5"
        >
          <Sparkles className="h-3 w-3 text-saffron-300" strokeWidth={2} />
          <span className="text-readout text-saffron-300/90">
            {formatMissionDate(now)} · {formatISTClock(now)} IST
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE_OUT_EXPO, delay: 0.1 }}
          className="relative mt-8 max-w-4xl text-balance font-display text-5xl leading-[1.08] tracking-tight text-ink-primary sm:text-6xl md:text-7xl"
        >
          A living digital twin of{" "}
          <span className="bg-gradient-to-r from-saffron-300 via-saffron-400 to-azure-300 bg-clip-text text-transparent">
            India
          </span>
          , built for decisions.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE_OUT_EXPO, delay: 0.22 }}
          className="relative mt-6 max-w-2xl text-balance text-base leading-relaxed text-ink-secondary sm:text-lg"
        >
          {APP_TAGLINE} — geospatial layers, simulation and decision-support analytics for every state and
          union territory, in one mission-control interface.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE_OUT_EXPO, delay: 0.34 }}
          className="relative mt-11 flex flex-col items-center gap-3.5 sm:flex-row"
        >
          <Link to={PLATFORM_ROOT}>
            <motion.span
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
              className="group inline-flex h-[52px] items-center gap-2 rounded-md bg-gradient-to-r from-saffron-400 to-saffron-600 px-7 py-3.5 text-sm font-medium text-void shadow-glow-saffron transition-shadow duration-200 hover:shadow-[0_0_0_1px_rgba(255,140,59,0.4),0_0_40px_-6px_rgba(255,140,59,0.75)]"
            >
              Enter Command Center
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" strokeWidth={2} />
            </motion.span>
          </Link>
          <motion.a
            href="#modules"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
            className="glass-panel inline-flex h-[52px] items-center rounded-md px-7 py-3.5 text-sm text-ink-secondary transition-colors duration-200 hover:text-ink-primary"
          >
            Explore modules
          </motion.a>
        </motion.div>

        {/* Platform facts */}
        <motion.div
          initial="initial"
          animate="animate"
          variants={staggerContainer}
          className="relative mt-20 grid w-full max-w-2xl grid-cols-1 gap-3.5 sm:grid-cols-3"
        >
          {PLATFORM_FACTS.map((fact) => (
            <motion.div key={fact.label} variants={staggerItem} whileHover={{ y: -3 }}>
              <GlassCard className="card-float h-full px-5 py-4 text-left transition-colors duration-300 hover:border-white/20">
                <p className="text-readout">{fact.label}</p>
                <p className="mt-1.5 font-display text-sm text-ink-primary">{fact.value}</p>
              </GlassCard>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Modules */}
      <section id="modules" className="relative mx-auto max-w-[1400px] px-5 pb-28 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
          className="mb-12 text-center"
        >
          <p className="text-readout text-saffron-400/80">Operational Modules</p>
          <h2 className="mt-3 font-display text-3xl tracking-tight text-ink-primary sm:text-4xl">
            Everything the platform tracks, in one place
          </h2>
        </motion.div>

        <motion.div
          initial="initial"
          whileInView="animate"
          viewport={{ once: true, margin: "-80px" }}
          variants={staggerContainer}
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {moduleItems.map((item) => {
            const Icon = item.icon;
            return (
              <motion.div key={item.id} variants={staggerItem} whileHover={{ y: -4 }}>
                <GlassCard className="card-float group flex h-full flex-col gap-4 p-7 transition-colors duration-300 hover:border-saffron-400/25">
                  <div className="flex h-11 w-11 items-center justify-center rounded-md border border-white/10 bg-gradient-to-br from-azure-500/15 via-white/5 to-transparent transition-colors duration-300 group-hover:from-saffron-500/20">
                    <Icon
                      className="h-5 w-5 text-azure-300 transition-colors duration-300 group-hover:text-saffron-300"
                      strokeWidth={1.6}
                    />
                  </div>
                  <div>
                    <p className="font-display text-base text-ink-primary">{item.label}</p>
                    <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{item.description}</p>
                  </div>
                </GlassCard>
              </motion.div>
            );
          })}
        </motion.div>
      </section>

      {/* Platform */}
      <section id="platform" className="relative mx-auto max-w-[1400px] px-5 pb-32 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
        >
          <GlassCard className="relative flex flex-col items-center gap-7 overflow-hidden px-6 py-16 text-center sm:px-16 sm:py-20">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_80%_at_50%_0%,rgba(255,140,59,0.10)_0%,rgba(0,0,0,0)_70%)]" />
            <p className="text-readout relative text-saffron-400/80">Ready when you are</p>
            <h2 className="relative max-w-xl text-balance font-display text-3xl tracking-tight text-ink-primary sm:text-4xl">
              Step into the Command Center and see the twin live.
            </h2>
            <Link to={PLATFORM_ROOT} className="relative">
              <motion.span
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
                className="group inline-flex h-[52px] items-center gap-2 rounded-md bg-gradient-to-r from-saffron-400 to-saffron-600 px-7 py-3.5 text-sm font-medium text-void shadow-glow-saffron transition-shadow duration-200 hover:shadow-[0_0_0_1px_rgba(255,140,59,0.4),0_0_40px_-6px_rgba(255,140,59,0.75)]"
              >
                Enter Platform
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" strokeWidth={2} />
              </motion.span>
            </Link>
          </GlassCard>
        </motion.div>
      </section>

      <footer className="relative border-t border-line px-5 py-9 sm:px-8">
        <div className="mx-auto flex max-w-[1400px] flex-col items-center justify-between gap-3 text-2xs text-ink-tertiary sm:flex-row">
          <span className="font-mono uppercase tracking-widest2">{APP_NAME} · Digital Twin Core</span>
          <span className="font-mono uppercase tracking-widest2">Built for India, at India scale</span>
        </div>
      </footer>
    </div>
  );
}
