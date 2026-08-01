import { Suspense } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { Navbar } from "./Navbar";
import { Sidebar } from "./Sidebar";
import { StatusBar } from "./StatusBar";
import { DigitalTwinViewport } from "@/twin/DigitalTwinViewport";
import { PageTransition } from "@/components/motion/PageTransition";
import { PageLoader } from "@/components/feedback/PageLoader";
import { ErrorBoundary } from "@/components/feedback/ErrorBoundary";
import { CommandCenter } from "@/command/components/CommandCenter";

/**
 * The city itself is the interface: a persistent, fullscreen 3D digital twin (`DigitalTwinViewport`)
 * sits at `z-0` and never remounts across route changes — every other route just floats page
 * content over it as translucent glass panels. This is the opposite composition model from a
 * classic sidebar+scrollable-main dashboard; nothing here draws an opaque background.
 */
export function AppShell() {
  const location = useLocation();

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-void">
      <DigitalTwinViewport />

      <Sidebar />
      <Navbar />
      <StatusBar />
      <CommandCenter />

      {/*
       * `pointer-events-none` here is deliberate and load-bearing: it's what lets clicks/drags in
       * the empty space around a floating panel fall through to the 3D city (orbit/zoom) instead
       * of being captured by an invisible full-bleed content box. Individual floating surfaces
       * (PageContainer and friends) opt back in with `pointer-events-auto` on themselves only.
       */}
      <main className="pointer-events-none absolute inset-0 z-10 overflow-y-auto pb-20 pl-4 pr-4 pt-24 lg:pl-28">
        <div className="relative mx-auto min-h-full w-full max-w-[1600px]">
          <ErrorBoundary boundaryLabel="Route">
            <Suspense fallback={<PageLoader />}>
              <AnimatePresence mode="wait" initial={false}>
                <PageTransition key={location.pathname}>
                  <Outlet />
                </PageTransition>
              </AnimatePresence>
            </Suspense>
          </ErrorBoundary>
        </div>
      </main>
    </div>
  );
}
