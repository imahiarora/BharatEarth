import { NavLink } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronsLeft, Satellite, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { PLATFORM_ROOT } from "@/lib/constants";
import { useUIStore } from "@/store/useUIStore";
import { useBreakpoint } from "@/hooks";
import { Tooltip } from "@/components/ui";
import { NAV_ITEMS } from "./navItems";
import { APP_NAME } from "@/lib/constants";
import { sidebarPanelVariants } from "@/components/motion/variants";

function SidebarContent({ expanded, onNavigate }: { expanded: boolean; onNavigate?: () => void }) {
  return (
    <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-4">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const link = (
          <NavLink
            key={item.id}
            to={item.path}
            end={item.path === PLATFORM_ROOT}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                "group relative flex items-center gap-3 rounded-sm px-3 py-2.5 text-sm font-medium transition-all duration-200",
                isActive
                  ? "bg-saffron-500/10 text-saffron-400"
                  : "text-ink-secondary hover:bg-azure-400/5 hover:text-ink-primary hover:shadow-[0_0_16px_-10px_rgba(61,214,245,0.6)]"
              )
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className={cn(
                    "absolute left-0 top-1/2 h-5 w-[2.5px] -translate-y-1/2 rounded-full bg-saffron-400 transition-opacity duration-150",
                    isActive ? "opacity-100" : "opacity-0"
                  )}
                />
                <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.6} />
                <AnimatePresence initial={false}>
                  {expanded && (
                    <motion.span
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: "auto" }}
                      exit={{ opacity: 0, width: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden whitespace-nowrap"
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </>
            )}
          </NavLink>
        );

        return expanded ? (
          link
        ) : (
          <Tooltip key={item.id} content={item.label} side="right">
            {link}
          </Tooltip>
        );
      })}
    </nav>
  );
}

export function Sidebar() {
  const isDesktop = useBreakpoint("lg");
  const sidebarExpanded = useUIStore((s) => s.sidebarExpanded);
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);
  const mobileSidebarOpen = useUIStore((s) => s.mobileSidebarOpen);
  const closeMobileSidebar = useUIStore((s) => s.closeMobileSidebar);

  if (!isDesktop) {
    return (
      <AnimatePresence>
        {mobileSidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeMobileSidebar}
              className="fixed inset-0 z-40 bg-void/70 backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="glass-dock fixed inset-y-3 left-3 z-50 flex w-[248px] flex-col rounded-2xl lg:hidden"
            >
              <div className="flex h-[60px] items-center justify-between border-b border-white/10 px-4">
                <div className="flex items-center gap-2">
                  <Satellite className="h-4.5 w-4.5 text-azure-400" strokeWidth={1.75} />
                  <span className="font-display text-sm text-ink-primary">{APP_NAME}</span>
                </div>
                <button
                  type="button"
                  aria-label="Close navigation"
                  onClick={closeMobileSidebar}
                  className="rounded-xs p-1 text-ink-tertiary hover:text-ink-primary"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <SidebarContent expanded onNavigate={closeMobileSidebar} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    );
  }

  return (
    <motion.aside
      variants={sidebarPanelVariants}
      animate={sidebarExpanded ? "expanded" : "collapsed"}
      initial={false}
      className="glass-dock fixed left-4 top-1/2 z-20 hidden max-h-[calc(100dvh-8rem)] -translate-y-1/2 flex-col overflow-hidden rounded-2xl lg:flex"
    >
      <div className="flex h-[52px] shrink-0 items-center justify-center border-b border-white/10 px-3">
        <button
          type="button"
          aria-label={sidebarExpanded ? "Collapse navigation" : "Expand navigation"}
          onClick={toggleSidebar}
          className={cn(
            "flex h-9 w-9 items-center justify-center rounded-full text-ink-tertiary transition-colors hover:bg-white/10 hover:text-ink-primary",
            !sidebarExpanded && "mx-auto"
          )}
        >
          <ChevronsLeft
            className={cn("h-4 w-4 transition-transform duration-300", !sidebarExpanded && "rotate-180")}
          />
        </button>
      </div>

      <SidebarContent expanded={sidebarExpanded} />

      <div className="border-t border-white/10 px-3 py-3">
        <AnimatePresence initial={false} mode="wait">
          {sidebarExpanded ? (
            <motion.p
              key="full"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-readout px-3 text-[10px] leading-relaxed"
            >
              Bharat Earth v0.1
              <br />
              Digital Twin Core
            </motion.p>
          ) : (
            <motion.div
              key="dot"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex justify-center"
            >
              <span className="h-1.5 w-1.5 animate-pulse-ring rounded-full bg-signal-green" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.aside>
  );
}
