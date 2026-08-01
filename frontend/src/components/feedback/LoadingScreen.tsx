import { motion } from "framer-motion";
import { APP_NAME } from "@/lib/constants";

export function LoadingScreen() {
  return (
    <div className="fixed inset-0 z-[999] flex flex-col items-center justify-center bg-void">
      <div className="bg-mission-grid absolute inset-0 opacity-40 [mask-image:radial-gradient(60%_60%_at_50%_50%,black,transparent)]" />

      <div className="relative flex flex-col items-center">
        <div className="relative h-16 w-16">
          <svg viewBox="0 0 64 64" fill="none" className="h-full w-full">
            <circle cx="32" cy="32" r="26" stroke="#1B232E" strokeWidth="1.5" />
            <motion.circle
              cx="32"
              cy="32"
              r="26"
              stroke="#FF8C3B"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeDasharray="40 200"
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1.4, ease: "linear" }}
              style={{ transformOrigin: "32px 32px" }}
            />
            <ellipse
              cx="32"
              cy="32"
              rx="26"
              ry="10.5"
              stroke="#3DD6F5"
              strokeOpacity="0.45"
              strokeWidth="1"
            />
            <circle cx="32" cy="32" r="3" fill="#FF8C3B" />
          </svg>
        </div>

        <motion.p
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.4 }}
          className="mt-5 font-display text-sm tracking-wide text-ink-primary"
        >
          {APP_NAME}
        </motion.p>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.4 }}
          className="text-readout mt-1.5"
        >
          Initializing platform services
        </motion.p>
      </div>
    </div>
  );
}
