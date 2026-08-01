import { Layers3 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { GisLayer } from "@/twin/types";

interface LayerPanelProps {
  layers: GisLayer[];
  activeLayerIds: Set<string>;
  onToggle: (layerId: string) => void;
}

export function LayerPanel({ layers, activeLayerIds, onToggle }: LayerPanelProps) {
  return (
    <div className="surface-panel pointer-events-auto w-60 p-3">
      <div className="mb-2 flex items-center gap-2 px-1">
        <Layers3 className="h-3.5 w-3.5 text-ink-tertiary" strokeWidth={1.75} />
        <p className="text-readout">Map Layers</p>
      </div>

      <div className="flex flex-col gap-0.5">
        {layers.map((layer) => {
          const isAvailable = layer.sourceKind !== "unavailable";
          const isActive = activeLayerIds.has(layer.id);

          return (
            <button
              key={layer.id}
              type="button"
              disabled={!isAvailable}
              onClick={() => onToggle(layer.id)}
              title={layer.description}
              className={cn(
                "flex items-center justify-between gap-2 rounded-sm px-2.5 py-2 text-left text-xs transition-colors",
                isAvailable ? "hover:bg-white/5" : "cursor-not-allowed opacity-40",
                isActive ? "text-ink-primary" : "text-ink-secondary"
              )}
            >
              <span>{layer.name}</span>
              <span
                className={cn(
                  "relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors",
                  isActive ? "bg-saffron-500" : "bg-line-strong"
                )}
              >
                <span
                  className={cn(
                    "inline-block h-3 w-3 transform rounded-full bg-white transition-transform",
                    isActive ? "translate-x-3.5" : "translate-x-0.5"
                  )}
                />
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
