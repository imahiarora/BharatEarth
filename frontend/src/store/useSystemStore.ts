import { create } from "zustand";
import type { SystemStatus } from "@/types";

interface SystemState {
  status: SystemStatus;
  isOnline: boolean;
  lastSyncedAt: Date | null;
  setStatus: (status: SystemStatus) => void;
  setOnline: (isOnline: boolean) => void;
  markSynced: () => void;
}

export const useSystemStore = create<SystemState>()((set) => ({
  status: "online",
  isOnline: typeof navigator !== "undefined" ? navigator.onLine : true,
  lastSyncedAt: null,
  setStatus: (status) => set({ status }),
  setOnline: (isOnline) => set({ isOnline, status: isOnline ? "online" : "offline" }),
  markSynced: () => set({ lastSyncedAt: new Date() }),
}));
