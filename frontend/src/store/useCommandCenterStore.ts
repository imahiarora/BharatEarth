import { create } from "zustand";
import { persist } from "zustand/middleware";

interface CommandCenterState {
  recentSearches: string[];
  addRecentSearch: (text: string) => void;
  clearRecentSearches: () => void;
}

const MAX_RECENT = 8;

/**
 * Persisted history of AI Command Center prompts the user has actually run — surfaced as "Recent
 * Searches" so a favorite command is one click away next session. Its own store (not folded into
 * `useUIStore`) since it's command-center-specific state, not general shell/layout state.
 */
export const useCommandCenterStore = create<CommandCenterState>()(
  persist(
    (set) => ({
      recentSearches: [],
      addRecentSearch: (text) =>
        set((state) => ({
          recentSearches: [text, ...state.recentSearches.filter((entry) => entry !== text)].slice(0, MAX_RECENT),
        })),
      clearRecentSearches: () => set({ recentSearches: [] }),
    }),
    { name: "bharat-earth.command-center" },
  ),
);
