import { useLocation } from "react-router-dom";
import { Menu, Sparkles, BellRing, SatelliteDish } from "lucide-react";
import { useClock, useBreakpoint } from "@/hooks";
import { formatISTClock, formatMissionDate } from "@/lib/utils";
import { APP_NAME, PLATFORM_ROOT } from "@/lib/constants";
import { useUIStore, useSystemStore } from "@/store";
import { IconButton, Badge } from "@/components/ui";
import { NAV_ITEMS } from "./navItems";

const STATUS_TONE = {
  online: "green",
  degraded: "amber",
  offline: "red",
} as const;

export function Navbar() {
  const now = useClock();
  const isDesktop = useBreakpoint("lg");
  const location = useLocation();
  const openMobileSidebar = useUIStore((s) => s.openMobileSidebar);
  const setCommandPaletteOpen = useUIStore((s) => s.setCommandPaletteOpen);
  const status = useSystemStore((s) => s.status);

  const activeItem = NAV_ITEMS.find((item) =>
    item.path === PLATFORM_ROOT
      ? location.pathname === PLATFORM_ROOT
      : location.pathname.startsWith(item.path)
  );

  return (
    <header
      className="group/nav fixed left-4 right-4 top-4 z-20 flex h-14 items-center gap-3 rounded-2xl px-4
                 bg-gradient-to-b from-white/[0.08] via-white/[0.04] to-white/[0.015]
                 border border-white/10
                 backdrop-blur-2xl backdrop-saturate-150
                 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.65),inset_0_1px_0_0_rgba(255,255,255,0.06)] lg:left-24"
    >
      {/* faint top hairline highlight, glass-panel style */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px rounded-t-2xl bg-gradient-to-r from-transparent via-white/25 to-transparent"
      />

      {!isDesktop && (
        <IconButton
          label="Open navigation"
          onClick={openMobileSidebar}
          className="transition-all duration-200 hover:scale-105 hover:bg-white/10 active:scale-95"
        >
          <Menu className="h-[18px] w-[18px] transition-transform duration-200 group-hover:rotate-3" strokeWidth={1.75} />
        </IconButton>
      )}

      <div className="flex items-center gap-2.5">
        <div
          className="flex h-8 w-8 items-center justify-center rounded-md border border-saffron-400/25
                     bg-gradient-to-br from-saffron-500/20 via-saffron-500/5 to-transparent
                     transition-all duration-300 hover:border-saffron-400/50 hover:shadow-glow-saffron"
        >
          <SatelliteDish
            className="h-4 w-4 text-saffron-400 transition-transform duration-500 ease-out-expo hover:rotate-45"
            strokeWidth={1.75}
          />
        </div>
        <div className="flex flex-col leading-none">
          <span className="font-display text-[13px] tracking-tight text-ink-primary">{APP_NAME}</span>
          {activeItem && (
            <span className="text-readout mt-0.5 text-[10px] tracking-widest2 text-ink-tertiary">
              {activeItem.label}
            </span>
          )}
        </div>
      </div>

      <div className="mx-2 hidden h-6 w-px bg-gradient-to-b from-transparent via-line-strong to-transparent sm:block" />

      <button
        type="button"
        onClick={() => setCommandPaletteOpen(true)}
        className="hidden min-w-[260px] items-center gap-2 rounded-sm border border-white/10 bg-white/[0.04] px-3 py-1.5
                   text-left text-xs text-ink-tertiary backdrop-blur-md
                   transition-all duration-200 hover:border-azure-400/40 hover:bg-white/[0.07] hover:text-ink-secondary
                   hover:shadow-[0_0_0_1px_rgba(61,214,245,0.18)] sm:flex"
      >
        <Sparkles className="h-3.5 w-3.5 text-azure-300 transition-transform duration-200" strokeWidth={1.75} />
        <span className="flex-1">Ask the AI Command Center…</span>
        <kbd className="rounded-xs border border-line-strong bg-surface/60 px-1.5 py-0.5 font-mono text-[10px] text-ink-tertiary">
          ⌘K
        </kbd>
      </button>

      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        <div className="hidden flex-col items-end leading-none md:flex">
          <span className="font-mono text-xs tabular-nums text-ink-primary">{formatISTClock(now)}</span>
          <span className="text-readout mt-0.5 text-[9px]">{formatMissionDate(now)} IST</span>
        </div>

        <div className="hidden h-6 w-px bg-gradient-to-b from-transparent via-line-strong to-transparent md:block" />

        <Badge tone={STATUS_TONE[status]} dot className="hidden backdrop-blur-md sm:inline-flex">
          {status}
        </Badge>

        <IconButton
          label="Notifications"
          className="transition-all duration-200 hover:scale-105 hover:bg-white/10 hover:text-azure-300 active:scale-95"
        >
          <BellRing className="h-[18px] w-[18px] transition-transform duration-300 hover:rotate-12" strokeWidth={1.75} />
        </IconButton>

        <button
          type="button"
          aria-label="Account"
          className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15
                     bg-gradient-to-br from-white/10 to-white/[0.02] text-xs font-medium text-ink-secondary
                     backdrop-blur-md transition-all duration-200
                     hover:scale-105 hover:border-saffron-400/40 hover:text-ink-primary hover:shadow-glow-saffron
                     active:scale-95"
        >
          BE
        </button>
      </div>
    </header>
  );
}
