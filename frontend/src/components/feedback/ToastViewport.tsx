import { createPortal } from "react-dom";
import { AnimatePresence } from "framer-motion";
import { useToastStore } from "@/store/useToastStore";
import { Toast } from "./Toast";

export function ToastViewport() {
  const toasts = useToastStore((state) => state.toasts);

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      className="pointer-events-none fixed bottom-4 right-4 z-[1000] flex flex-col-reverse gap-2.5 xs:bottom-6 xs:right-6"
      aria-live="polite"
      aria-label="Notifications"
    >
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <div key={t.id} className="pointer-events-auto">
            <Toast toast={t} />
          </div>
        ))}
      </AnimatePresence>
    </div>,
    document.body
  );
}
