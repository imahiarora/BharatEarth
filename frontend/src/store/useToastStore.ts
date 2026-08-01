import { create } from "zustand";
import { generateId } from "@/lib/utils";
import { TOAST_DEFAULT_DURATION_MS } from "@/lib/constants";
import type { ToastMessage, ToastVariant } from "@/types";

interface ToastState {
  toasts: ToastMessage[];
  push: (toast: Omit<ToastMessage, "id"> | string, variant?: ToastVariant) => string;
  dismiss: (id: string) => void;
  clear: () => void;
}

export const useToastStore = create<ToastState>()((set) => ({
  toasts: [],
  push: (toast, variant = "info") => {
    const id = generateId("toast");
    const payload: ToastMessage =
      typeof toast === "string"
        ? { id, title: toast, variant, durationMs: TOAST_DEFAULT_DURATION_MS }
        : { id, durationMs: TOAST_DEFAULT_DURATION_MS, ...toast };

    set((state) => ({ toasts: [...state.toasts, payload] }));
    return id;
  },
  dismiss: (id) => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
  clear: () => set({ toasts: [] }),
}));

/**
 * Convenience, non-hook API for firing toasts from outside React
 * components (e.g. the API layer's error handling path).
 */
export const toast = {
  success: (title: string, description?: string) =>
    useToastStore.getState().push({ title, description, variant: "success" } as Omit<ToastMessage, "id">),
  error: (title: string, description?: string) =>
    useToastStore.getState().push({ title, description, variant: "error" } as Omit<ToastMessage, "id">),
  warning: (title: string, description?: string) =>
    useToastStore.getState().push({ title, description, variant: "warning" } as Omit<ToastMessage, "id">),
  info: (title: string, description?: string) =>
    useToastStore.getState().push({ title, description, variant: "info" } as Omit<ToastMessage, "id">),
};
