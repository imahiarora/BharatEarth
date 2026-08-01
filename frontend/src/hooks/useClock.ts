import { useEffect, useState } from "react";

/**
 * Ticks once per second and returns the current Date. Used to drive the
 * IST clock readout in the navbar and any other live telemetry text.
 */
export function useClock(intervalMs = 1000): Date {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);

  return now;
}
