import { create } from "zustand";
import { persist } from "zustand/middleware";

interface UIState {
  /** Whether the primary sidebar is expanded (desktop) or open (mobile overlay). */
  sidebarExpanded: boolean;
  /** Whether the mobile sidebar overlay is currently open. */
  mobileSidebarOpen: boolean;
  commandPaletteOpen: boolean;
  toggleSidebar: () => void;
  setSidebarExpanded: (expanded: boolean) => void;
  openMobileSidebar: () => void;
  closeMobileSidebar: () => void;
  setCommandPaletteOpen: (open: boolean) => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      sidebarExpanded: true,
      mobileSidebarOpen: false,
      commandPaletteOpen: false,
      toggleSidebar: () => set((state) => ({ sidebarExpanded: !state.sidebarExpanded })),
      setSidebarExpanded: (expanded) => set({ sidebarExpanded: expanded }),
      openMobileSidebar: () => set({ mobileSidebarOpen: true }),
      closeMobileSidebar: () => set({ mobileSidebarOpen: false }),
      setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),
    }),
    {
      name: "bharat-earth.ui",
      partialize: (state) => ({ sidebarExpanded: state.sidebarExpanded }),
    }
  )
);
