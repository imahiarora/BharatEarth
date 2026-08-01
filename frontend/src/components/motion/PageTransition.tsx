import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { pageVariants } from "./variants";

export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="h-full w-full"
    >
      {children}
    </motion.div>
  );
}
