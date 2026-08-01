import { BREAKPOINTS } from "@/lib/constants";
import { useMediaQuery } from "./useMediaQuery";

type Breakpoint = keyof typeof BREAKPOINTS;

/**
 * Returns true when the viewport is at least as wide as the given
 * Tailwind breakpoint token (mirrors Tailwind's `min-width` semantics).
 */
export function useBreakpoint(breakpoint: Breakpoint): boolean {
  return useMediaQuery(`(min-width: ${BREAKPOINTS[breakpoint]}px)`);
}

/**
 * Convenience hook exposing the common device tiers used across layout
 * decisions (sidebar collapse, grid column counts, etc).
 */
export function useDeviceTier(): "mobile" | "tablet" | "desktop" {
  const isTablet = useBreakpoint("md");
  const isDesktop = useBreakpoint("lg");
  if (isDesktop) return "desktop";
  if (isTablet) return "tablet";
  return "mobile";
}
