import { useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { RotateCcw } from "lucide-react";
import * as THREE from "three";
import { useRegions } from "@/twin/hooks/useRegions";
import { useCities } from "@/twin/hooks/useCities";
import { useGisLayers } from "@/twin/hooks/useGisLayers";
import { TwinScene } from "@/twin/components/TwinScene";
import { SelectionPanel } from "@/twin/components/SelectionPanel";
import { ScenarioReactionHUD } from "@/twin/components/ScenarioReactionHUD";
import { PageLoader } from "@/components/feedback/PageLoader";
import { useMediaQuery } from "@/hooks";
import { useTwinStore, useSimulationSceneStore } from "@/store";

/**
 * The persistent, fullscreen 3D backdrop — mounted once in `AppShell` (not per-route), so the
 * WebGL context and camera state survive navigation. All page content floats over this as a
 * separate overlay layer; this component owns only the scene and the marker-selection HUD that's
 * meaningful regardless of which route is active.
 */
export function DigitalTwinViewport() {
  const regionsQuery = useRegions();
  const citiesQuery = useCities();
  const layersQuery = useGisLayers();
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  const selectedRegion = useTwinStore((s) => s.selectedRegion);
  const selectedCity = useTwinStore((s) => s.selectedCity);
  const resetToken = useTwinStore((s) => s.resetToken);
  const activeLayerIds = useTwinStore((s) => s.activeLayerIds);
  const selectRegion = useTwinStore((s) => s.selectRegion);
  const selectCity = useTwinStore((s) => s.selectCity);
  const clearSelection = useTwinStore((s) => s.clearSelection);
  const resetView = useTwinStore((s) => s.resetView);
  const clearReaction = useSimulationSceneStore((s) => s.clearReaction);

  const layers = useMemo(() => layersQuery.data ?? [], [layersQuery.data]);
  const effectiveActiveLayers = useMemo(() => {
    if (activeLayerIds) return activeLayerIds;
    return new Set(layers.filter((l) => l.enabledByDefault).map((l) => l.id));
  }, [activeLayerIds, layers]);

  const isLoading = regionsQuery.isLoading || citiesQuery.isLoading;

  if (isLoading) {
    return (
      <div className="fixed inset-0 z-0 flex items-center justify-center bg-void">
        <PageLoader label="Retrieving twin data" />
      </div>
    );
  }

  const regions = regionsQuery.data ?? [];
  const cities = citiesQuery.data ?? [];
  const showAdmin = effectiveActiveLayers.has("admin-boundaries");

  return (
    <>
      <div className="fixed inset-0 z-0 overflow-hidden bg-void">
        <Canvas
          key={resetToken}
          shadows
          camera={{ position: [0, 13, 28], fov: 48 }}
          dpr={[1, 2]}
          gl={{ antialias: false, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.1 }}
        >
          <TwinScene
            regions={regions}
            cities={cities}
            showRegions={showAdmin}
            showCities={showAdmin}
            selectedRegionId={selectedRegion?.id ?? null}
            selectedCityId={selectedCity?.id ?? null}
            onSelectRegion={selectRegion}
            onSelectCity={selectCity}
            reduceMotion={reduceMotion}
          />
        </Canvas>
      </div>

      {/*
       * A separate top-level sibling, NOT nested inside the Canvas's z-0 div — a child z-index
       * can never escape its ancestor's stacking context, so nesting this there would leave it
       * permanently stuck behind AppShell's routed page content (z-10) no matter what z-index it
       * was given. z-20 matches the rest of the always-on-top chrome (dock/navbar/status bar).
       * Padding matches AppShell's page-content safe area so it also clears that chrome visually.
       */}
      <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between pb-20 pl-4 pr-4 pt-24 lg:pl-28">
        <div className="flex items-start justify-between gap-3">
          <ScenarioReactionHUD />

          <button
            type="button"
            onClick={() => {
              resetView();
              clearReaction();
            }}
            className="glass-chip pointer-events-auto flex shrink-0 items-center gap-1.5 px-3 py-2 text-xs text-ink-secondary transition-colors hover:text-ink-primary"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
            Reset View
          </button>
        </div>

        <div className="flex items-end justify-end">
          {(selectedRegion || selectedCity) && (
            <SelectionPanel region={selectedRegion} city={selectedCity} onClose={clearSelection} />
          )}
        </div>
      </div>
    </>
  );
}
