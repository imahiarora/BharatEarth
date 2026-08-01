import { useEffect, useState } from "react";
import { RouterProvider } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { router } from "@/app/routes";
import { AppProviders } from "@/app/providers";
import { LoadingScreen } from "@/components/feedback/LoadingScreen";
import { useSystemStore } from "@/store";

/** Minimum time the boot screen is shown, so the sequence never flashes. */
const MIN_BOOT_MS = 650;

function useConnectivityWatcher(): void {
  const setOnline = useSystemStore((s) => s.setOnline);

  useEffect(() => {
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [setOnline]);
}

export default function App() {
  const [booted, setBooted] = useState(false);
  useConnectivityWatcher();

  useEffect(() => {
    const timer = window.setTimeout(() => setBooted(true), MIN_BOOT_MS);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <AppProviders>
      <AnimatePresence mode="wait">
        {!booted ? (
          <motion.div key="boot" exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
            <LoadingScreen />
          </motion.div>
        ) : (
          <motion.div
            key="app"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.35 }}
            className="h-dvh w-full"
          >
            <RouterProvider router={router} />
          </motion.div>
        )}
      </AnimatePresence>
    </AppProviders>
  );
}
