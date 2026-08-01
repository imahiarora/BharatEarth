import { forwardRef, useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Car,
  Clock,
  Droplets,
  Hospital,
  Mic,
  Route,
  Sparkles,
  Sun,
  TrainFront,
  TreePine,
  Waves,
  X,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { EASE_OUT_EXPO } from "@/components/motion/variants";
import {
  toast,
  useCommandCenterStore,
  useLatestSimulationStore,
  useSimulationSceneStore,
  useTwinStore,
  useUIStore,
} from "@/store";
import { useCities } from "@/twin/hooks/useCities";
import { useRegions } from "@/twin/hooks/useRegions";
import { projectLatLngToPlane } from "@/twin/utils/geo";
import { getAiSuggestions, parseCommand } from "@/command/promptParser";
import { synthesizeSimulationResult } from "@/command/syntheticSimulation";
import { useVoiceInput } from "@/command/hooks/useVoiceInput";
import { AnimatedPlaceholder } from "@/command/components/AnimatedPlaceholder";
import { createScenario, runScenario } from "@/simulation/api/scenarioMutations";
import type { InterventionType, ScenarioInput } from "@/simulation/types";
import type { City } from "@/twin/types";

const INTERVENTION_ICONS: Record<InterventionType, LucideIcon> = {
  SOLAR_CAPACITY: Sun,
  METRO_EXPANSION: TrainFront,
  AFFORESTATION: TreePine,
  TRAFFIC_MANAGEMENT: Car,
  WATER_INFRASTRUCTURE: Droplets,
  FLOOD_DEFENSE: Waves,
  HOSPITAL_EXPANSION: Hospital,
  HIGHWAY_EXPANSION: Route,
  SMART_CITY_INITIATIVE: Sparkles,
};

const TIER_FLY_DISTANCE: Record<City["tier"], number> = {
  METRO: 15,
  TIER_1: 12,
  TIER_2: 10,
  TIER_3: 8.5,
};
const REGION_FLY_DISTANCE = 18;

interface NavigableRow {
  key: string;
  text: string;
  icon: LucideIcon;
}

/**
 * The AI Command Center — replaces the old plain "Search the platform" trigger with a floating,
 * Spotlight/Arc/VisionOS-styled glass bar that turns a typed (or spoken) natural-language command
 * directly into twin actions: fly the camera to the named place, surface its holographic HUD
 * panel (`HoloCityAnchor`, already keyed off `selectedCity`), and kick off a simulation reacting
 * the whole scene. Mounted once at the `AppShell` level; visibility is driven by the existing
 * `useUIStore.commandPaletteOpen` flag the navbar's search button already toggles.
 */
export function CommandCenter() {
  const isOpen = useUIStore((s) => s.commandPaletteOpen);
  const setOpen = useUIStore((s) => s.setCommandPaletteOpen);
  const recentSearches = useCommandCenterStore((s) => s.recentSearches);
  const addRecentSearch = useCommandCenterStore((s) => s.addRecentSearch);

  const citiesQuery = useCities();
  const regionsQuery = useRegions();
  const cities = useMemo(() => citiesQuery.data ?? [], [citiesQuery.data]);
  const regions = useMemo(() => regionsQuery.data ?? [], [regionsQuery.data]);

  const [query, setQuery] = useState("");
  const [highlightIndex, setHighlightIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const submittingRef = useRef(false);

  // Global ⌘K / Ctrl+K to open from anywhere in the shell, Esc to close — Spotlight/Arc convention.
  useEffect(() => {
    const handler = (event: globalThis.KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(true);
      } else if (event.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [setOpen]);

  useEffect(() => {
    if (!isOpen) return;
    setQuery("");
    setHighlightIndex(0);
    const frame = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [isOpen]);

  const voice = useVoiceInput({
    onResult: (transcript) => {
      setQuery(transcript);
      inputRef.current?.focus();
    },
  });

  const suggestions = useMemo(() => getAiSuggestions(query), [query]);
  const filteredRecents = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q ? recentSearches.filter((entry) => entry.toLowerCase().includes(q)) : recentSearches;
    return list.slice(0, 4);
  }, [recentSearches, query]);

  const navigable: NavigableRow[] = useMemo(
    () => [
      ...filteredRecents.map((text) => ({ key: `recent-${text}`, text, icon: Clock })),
      ...suggestions.map((s) => ({ key: s.id, text: s.text, icon: INTERVENTION_ICONS[s.interventionType] })),
    ],
    [filteredRecents, suggestions],
  );

  const close = () => setOpen(false);

  const execute = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || submittingRef.current) return;

    const parsed = parseCommand(trimmed, cities, regions);
    if (!parsed) {
      toast.warning(
        "Couldn't place that command",
        'Try naming a city or state, e.g. "Reduce Delhi AQI below 80".',
      );
      return;
    }

    submittingRef.current = true;
    const { city, region, interventionType, interventionLabel } = parsed;

    // 1. Camera flies to the place, and its holographic dashboard appears — both instant, no
    //    network dependency, so this happens the moment Enter is pressed.
    const focusPoint = city
      ? projectLatLngToPlane(city.latitude, city.longitude)
      : projectLatLngToPlane(region.centroidLat, region.centroidLng);
    const distance = city ? TIER_FLY_DISTANCE[city.tier] : REGION_FLY_DISTANCE;
    useTwinStore.getState().requestCameraFocus(focusPoint.x, focusPoint.z, distance);
    if (city) {
      useTwinStore.getState().selectCity(city);
    } else {
      useTwinStore.getState().selectRegion(region);
    }

    addRecentSearch(trimmed);
    close();

    // 2. Kick off the simulation — try the real deterministic backend engine first (works once an
    //    authenticated admin session exists to create a scenario), falling back to a client-side
    //    preview reaction otherwise, so the command always visibly "runs" something.
    const targetLabel = city?.name ?? region.name;
    const scenarioInput: ScenarioInput = {
      name: trimmed.slice(0, 80),
      regionId: region.id,
      durationMonths: 24,
      budgetCapInrCrore: null,
      interventions: [{ type: interventionType, intensity: 65, startMonth: 0, durationMonths: 18 }],
    };

    try {
      const scenario = await createScenario(scenarioInput);
      const result = await runScenario(scenario);
      useSimulationSceneStore.getState().setReactionFromResult(result, trimmed);
      // Shares this run with every other module (Analytics, Alerts, Command Center KPIs, AI
      // recommendations) — see `store/useLatestSimulationStore.ts`.
      useLatestSimulationStore.getState().setLatestSimulation(result, {
        scenarioName: trimmed,
        budgetCapInrCrore: scenario.budgetCapInrCrore,
      });
      toast.success("Simulation running", `${interventionLabel} · ${targetLabel}`);
    } catch {
      const preview = synthesizeSimulationResult(region.id, interventionType, 24);
      useSimulationSceneStore.getState().setReactionFromResult(preview, trimmed);
      useLatestSimulationStore.getState().setLatestSimulation(preview, {
        scenarioName: trimmed,
        budgetCapInrCrore: null,
      });
      toast.info("Simulation preview started", `${interventionLabel} · ${targetLabel} (offline preview)`);
    } finally {
      submittingRef.current = false;
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setHighlightIndex((i) => Math.min(i + 1, Math.max(0, navigable.length - 1)));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setHighlightIndex((i) => Math.max(i - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      const target = navigable[highlightIndex]?.text ?? query;
      void execute(target);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            key="command-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={close}
            className="fixed inset-0 z-40 bg-void/70 backdrop-blur-sm"
          />

          <div className="fixed inset-x-0 top-[14vh] z-50 flex justify-center px-4">
            <motion.div
              key="command-panel"
              initial={{ opacity: 0, y: -16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.97 }}
              transition={{ duration: 0.32, ease: EASE_OUT_EXPO }}
              className="holo-panel w-full max-w-xl overflow-hidden !rounded-2xl p-0"
            >
              <div className="flex items-center gap-3 border-b border-azure-400/15 px-4 py-3.5">
                <Sparkles className="h-4 w-4 shrink-0 text-azure-300" strokeWidth={1.75} />

                <div className="relative min-w-0 flex-1">
                  <input
                    ref={inputRef}
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setHighlightIndex(0);
                    }}
                    onKeyDown={handleKeyDown}
                    aria-label="AI command"
                    className="w-full bg-transparent font-display text-sm text-ink-primary outline-none"
                  />
                  {query.length === 0 && (
                    <div className="pointer-events-none absolute inset-0 flex items-center">
                      <AnimatedPlaceholder active={isOpen} />
                    </div>
                  )}
                </div>

                {voice.isSupported && (
                  <button
                    type="button"
                    aria-label={voice.isListening ? "Stop voice input" : "Start voice input"}
                    onClick={() => (voice.isListening ? voice.stop() : voice.start())}
                    className={cn(
                      "relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors",
                      voice.isListening
                        ? "border-signal-red/50 text-signal-red"
                        : "border-azure-400/25 text-azure-300 hover:border-azure-400/50 hover:text-azure-200",
                    )}
                  >
                    {voice.isListening && (
                      <motion.span
                        aria-hidden
                        className="absolute inset-0 rounded-full bg-signal-red/25"
                        animate={{ scale: [1, 1.6], opacity: [0.6, 0] }}
                        transition={{ duration: 1.1, repeat: Infinity, ease: "easeOut" }}
                      />
                    )}
                    <Mic className="relative h-3.5 w-3.5" strokeWidth={1.75} />
                  </button>
                )}

                <button
                  type="button"
                  aria-label="Close"
                  onClick={close}
                  className="shrink-0 rounded-sm p-1 text-ink-tertiary transition-colors hover:text-ink-primary"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="max-h-[50vh] overflow-y-auto p-2">
                {filteredRecents.length > 0 && (
                  <Section label="Recent Searches">
                    <AnimatePresence mode="popLayout" initial={false}>
                      {filteredRecents.map((text, i) => (
                        <SuggestionRow
                          key={`recent-${text}`}
                          icon={Clock}
                          text={text}
                          isHighlighted={highlightIndex === i}
                          onClick={() => void execute(text)}
                          onMouseEnter={() => setHighlightIndex(i)}
                        />
                      ))}
                    </AnimatePresence>
                  </Section>
                )}

                <Section label="AI Suggestions">
                  <AnimatePresence mode="popLayout" initial={false}>
                    {suggestions.map((s, i) => {
                      const idx = filteredRecents.length + i;
                      return (
                        <SuggestionRow
                          key={s.id}
                          icon={INTERVENTION_ICONS[s.interventionType]}
                          text={s.text}
                          isHighlighted={highlightIndex === idx}
                          onClick={() => void execute(s.text)}
                          onMouseEnter={() => setHighlightIndex(idx)}
                        />
                      );
                    })}
                  </AnimatePresence>
                  {suggestions.length === 0 && (
                    <p className="px-3 py-4 text-center text-2xs text-ink-tertiary">
                      No matching prompts — press Enter to run this command anyway.
                    </p>
                  )}
                </Section>
              </div>

              <div className="border-t border-azure-400/10 px-4 py-2 text-2xs text-ink-tertiary">
                <span>↑↓ navigate · Enter run · Esc close</span>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-1 last:mb-0">
      <p className="px-2.5 py-1.5 font-mono text-2xs uppercase tracking-widest2 text-ink-tertiary">{label}</p>
      <div className="space-y-0.5">{children}</div>
    </div>
  );
}

interface SuggestionRowProps {
  icon: LucideIcon;
  text: string;
  isHighlighted: boolean;
  onClick: () => void;
  onMouseEnter: () => void;
}

// `forwardRef` is required here, not stylistic: `AnimatePresence mode="popLayout"` (used by the
// parent list) attaches a ref to each child to measure it during exit animations, and React
// throws "function components cannot be given refs" for a plain function component.
const SuggestionRow = forwardRef<HTMLButtonElement, SuggestionRowProps>(function SuggestionRow(
  { icon: Icon, text, isHighlighted, onClick, onMouseEnter },
  ref,
) {
  return (
    <motion.button
      ref={ref}
      type="button"
      layout
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      className={cn(
        "flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-xs transition-colors",
        isHighlighted ? "bg-azure-400/10 text-ink-primary" : "text-ink-secondary hover:bg-white/5",
      )}
    >
      <Icon className="h-3.5 w-3.5 shrink-0 text-azure-300" strokeWidth={1.75} />
      <span className="flex-1 truncate">{text}</span>
    </motion.button>
  );
});
