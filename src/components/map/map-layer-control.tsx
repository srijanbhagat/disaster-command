"use client";

import { AlertTriangle, Cross, LifeBuoy, Route, Tent } from "lucide-react";
import { GlassPanel } from "@/components/ui/glass-panel";
import { cn } from "@/lib/utils";

export interface MapLayers {
  incidents: boolean;
  shelters: boolean;
  hospitals: boolean;
  rescueTeams: boolean;
  evacuationRoutes: boolean;
}

interface MapLayerControlProps {
  layers: MapLayers;
  onToggle: (key: keyof MapLayers) => void;
}

const layerConfig: { key: keyof MapLayers; label: string; icon: typeof AlertTriangle; dotColor: string }[] = [
  { key: "incidents", label: "Emergency zones", icon: AlertTriangle, dotColor: "bg-critical-600" },
  { key: "shelters", label: "Relief shelters", icon: Tent, dotColor: "bg-accent-600" },
  { key: "hospitals", label: "Hospitals", icon: Cross, dotColor: "bg-[#7C3AED]" },
  { key: "rescueTeams", label: "Rescue teams", icon: LifeBuoy, dotColor: "bg-warning-600" },
  { key: "evacuationRoutes", label: "Evacuation routes", icon: Route, dotColor: "bg-success-600" },
];

/**
 * Floating glass control panel anchored over the map for toggling
 * layer visibility. Each toggle uses a small color dot matching the
 * marker/zone color so the legend doubles as a key.
 */
export function MapLayerControl({ layers, onToggle }: MapLayerControlProps) {
  return (
    <GlassPanel strong className="w-56 p-3">
      <p className="px-1 pb-2 text-xs font-semibold text-ink dark:text-ink-inverse">Map layers</p>
      <div className="flex flex-col gap-1">
        {layerConfig.map(({ key, label, icon: Icon, dotColor }) => {
          const active = layers[key];
          return (
            <button
              key={key}
              onClick={() => onToggle(key)}
              className={cn(
                "flex items-center justify-between gap-2 rounded-lg px-2 py-2 text-left text-xs transition-colors",
                active
                  ? "bg-ink/[0.04] text-ink dark:bg-white/[0.06] dark:text-ink-inverse"
                  : "text-ink-muted hover:bg-ink/[0.03] dark:hover:bg-white/[0.03]"
              )}
            >
              <span className="flex items-center gap-2">
                <Icon className="h-3.5 w-3.5" />
                {label}
              </span>
              <span className="flex items-center gap-1.5">
                <span className={cn("h-2 w-2 rounded-full", dotColor, !active && "opacity-30")} />
                <span
                  className={cn(
                    "relative inline-flex h-4 w-7 items-center rounded-full transition-colors",
                    active ? "bg-accent-600" : "bg-ink/15 dark:bg-white/15"
                  )}
                >
                  <span
                    className={cn(
                      "inline-block h-3 w-3 transform rounded-full bg-white transition-transform",
                      active ? "translate-x-3.5" : "translate-x-0.5"
                    )}
                  />
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </GlassPanel>
  );
}
