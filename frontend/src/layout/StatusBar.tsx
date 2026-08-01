import { Wifi, WifiOff, GitBranch } from "lucide-react";
import { useSystemStore } from "@/store";
import { formatCoordinate } from "@/lib/utils";
import { cn } from "@/lib/utils";

const INDIA_CENTROID = { lat: 22.3511, lng: 78.6677 };

export function StatusBar() {
  const isOnline = useSystemStore((s) => s.isOnline);
  const status = useSystemStore((s) => s.status);

  return (
    <footer className="glass-chip fixed bottom-4 left-4 z-20 flex h-9 items-center gap-4 overflow-hidden px-4 text-[10px] lg:left-24">
      <div
        className={cn(
          "pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-azure-400/60 to-transparent",
          status === "online" && "animate-scan-sweep"
        )}
      />

      <div className="flex items-center gap-4 font-mono text-ink-tertiary">
        <span className="flex items-center gap-1.5">
          {isOnline ? (
            <Wifi className="h-3 w-3 text-signal-green" strokeWidth={1.75} />
          ) : (
            <WifiOff className="h-3 w-3 text-signal-red" strokeWidth={1.75} />
          )}
          {isOnline ? "LINK NOMINAL" : "LINK LOST"}
        </span>
        <span className="hidden tracking-wide sm:inline">
          TWIN REF · {formatCoordinate(INDIA_CENTROID.lat, INDIA_CENTROID.lng)}
        </span>
        <span className="hidden items-center gap-1.5 md:flex">
          <GitBranch className="h-3 w-3" strokeWidth={1.75} />
          core-0.1.0
        </span>
      </div>
    </footer>
  );
}
