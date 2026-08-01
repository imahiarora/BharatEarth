import type { ReactNode } from "react";
import { ErrorBoundary } from "@/components/feedback/ErrorBoundary";
import { ToastViewport } from "@/components/feedback/ToastViewport";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ErrorBoundary boundaryLabel="Application">
      {children}
      <ToastViewport />
    </ErrorBoundary>
  );
}
