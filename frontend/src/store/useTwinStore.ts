import { create } from "zustand";
import type { Region, City } from "@/twin/types";

/** A one-shot request for the twin's camera to glide to a world-plane point — e.g. the AI Command
 * Center resolving a prompt to a city. `requestId` is bumped on every call (even to the same
 * coordinates) so `CameraFlyController` can detect "fly here again" as a fresh request. */
export interface CameraFocusRequest {
  x: number;
  z: number;
  /** Desired camera-to-target distance once the flight settles. */
  distance: number;
  requestId: number;
}

interface TwinState {
  selectedRegion: Region | null;
  selectedCity: City | null;
  /** Bumped to force the orbit camera back to its default framing (e.g. a "Reset View" action). */
  resetToken: number;
  /** `null` means "use each layer's `enabledByDefault` flag" — set once a user toggles anything. */
  activeLayerIds: Set<string> | null;
  /** The city whose building cluster the pointer is currently over, if any — drives the
   * holographic HUD panel (`HoloCityAnchor`) independently of click-based selection. */
  hoveredCityId: string | null;
  /** The twin's current outstanding "fly the camera here" request, if any — consumed by
   * `CameraFlyController` inside the `<Canvas>`. */
  cameraFocusRequest: CameraFocusRequest | null;
  selectRegion: (region: Region | null) => void;
  selectCity: (city: City | null) => void;
  clearSelection: () => void;
  resetView: () => void;
  toggleLayer: (layerId: string, defaultActiveIds: string[]) => void;
  setHoveredCity: (cityId: string | null) => void;
  requestCameraFocus: (x: number, z: number, distance: number) => void;
}

/**
 * Shared selection/camera-focus/layer-visibility state for the persistent, app-shell-level 3D
 * backdrop. Replaces the local `useState` that used to live inside `DigitalTwinViewport` now that
 * the canvas is mounted once at the shell level and outlives route changes — any page (e.g.
 * `LayersPage`'s toggle panel, or Mission Planner focusing a project's region) can read or drive
 * the twin's state through this store even though it doesn't own the `<Canvas>` itself.
 */
export const useTwinStore = create<TwinState>()((set) => ({
  selectedRegion: null,
  selectedCity: null,
  resetToken: 0,
  activeLayerIds: null,
  hoveredCityId: null,
  cameraFocusRequest: null,
  selectRegion: (region) => set({ selectedRegion: region, selectedCity: null }),
  selectCity: (city) => set({ selectedCity: city, selectedRegion: null }),
  clearSelection: () => set({ selectedRegion: null, selectedCity: null }),
  resetView: () =>
    set((state) => ({ selectedRegion: null, selectedCity: null, resetToken: state.resetToken + 1 })),
  toggleLayer: (layerId, defaultActiveIds) =>
    set((state) => {
      const base = state.activeLayerIds ?? new Set(defaultActiveIds);
      const next = new Set(base);
      if (next.has(layerId)) {
        next.delete(layerId);
      } else {
        next.add(layerId);
      }
      return { activeLayerIds: next };
    }),
  setHoveredCity: (cityId) =>
    set((state) => (state.hoveredCityId === cityId ? state : { hoveredCityId: cityId })),
  requestCameraFocus: (x, z, distance) =>
    set({ cameraFocusRequest: { x, z, distance, requestId: Date.now() } }),
}));
