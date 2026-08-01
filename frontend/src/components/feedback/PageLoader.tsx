import { motion } from "framer-motion";
import { Spinner } from "@/components/ui";

export function PageLoader({ label = "Loading module" }: { label?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="flex h-full min-h-[60vh] w-full flex-col items-center justify-center gap-3"
    >
      <div className="relative flex h-12 w-12 items-center justify-center">
        {/* `animate-pulse` (opacity only, not the hardcoded-green `animate-pulse-ring` used for
            online-status dots) keeps this glow correctly azure-toned. */}
        <span className="absolute inset-0 animate-pulse rounded-full bg-azure-400/10 shadow-glow-azure" />
        <Spinner size={22} className="relative text-azure-300" />
      </div>
      <p className="text-readout">{label}</p>
    </motion.div>
  );
}
