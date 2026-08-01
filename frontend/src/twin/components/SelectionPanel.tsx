import { X, MapPin, Users, Ruler, Mountain, Landmark } from "lucide-react";
import { Badge } from "@/components/ui";
import type { Region, City } from "@/twin/types";

interface SelectionPanelProps {
  region?: Region | null;
  city?: City | null;
  onClose: () => void;
}

function formatNumber(value: number | null): string {
  if (value === null) return "—";
  return new Intl.NumberFormat("en-IN").format(value);
}

export function SelectionPanel({ region, city, onClose }: SelectionPanelProps) {
  const target = region ?? city;
  if (!target) return null;

  return (
    <div className="surface-panel pointer-events-auto w-72 p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-readout text-saffron-400/80">{region ? "Region" : "City"}</p>
          <h3 className="mt-1 font-display text-base text-ink-primary">{region?.name ?? city?.name}</h3>
        </div>
        <button
          type="button"
          aria-label="Close details"
          onClick={onClose}
          className="rounded-xs p-1 text-ink-tertiary transition-colors hover:text-ink-primary"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="mt-4 space-y-2.5 text-xs">
        {region && (
          <>
            <Row icon={Landmark} label="Type" value={region.type === "STATE" ? "State" : "Union Territory"} />
            <Row icon={MapPin} label="Code" value={region.code} />
            <Row icon={Users} label="Population" value={formatNumber(region.population)} />
            <Row
              icon={Ruler}
              label="Area"
              value={region.areaSqKm ? `${formatNumber(region.areaSqKm)} km²` : "—"}
            />
          </>
        )}
        {city && (
          <>
            <Row icon={Landmark} label="Tier" value={city.tier.replace("_", " ")} />
            {city.isStateCapital && (
              <div>
                <Badge tone="green" dot>
                  State Capital
                </Badge>
              </div>
            )}
            <Row icon={Users} label="Population" value={formatNumber(city.population)} />
            <Row
              icon={Mountain}
              label="Elevation"
              value={city.elevationMeters ? `${city.elevationMeters} m` : "—"}
            />
          </>
        )}
      </div>
    </div>
  );
}

function Row({ icon: Icon, label, value }: { icon: typeof MapPin; label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="flex items-center gap-1.5 text-ink-tertiary">
        <Icon className="h-3.5 w-3.5" strokeWidth={1.6} />
        {label}
      </span>
      <span className="font-mono text-ink-primary">{value}</span>
    </div>
  );
}
