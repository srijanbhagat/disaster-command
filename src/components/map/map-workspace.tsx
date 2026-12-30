"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { GlassPanel } from "@/components/ui/glass-panel";
import { MapLayerControl, type MapLayers } from "@/components/map/map-layer-control";
import { SectorSelector } from "@/components/map/sector-selector";
import type { Incident } from "@/types";

// Leaflet relies on `window`/`document`, so the map must be loaded
// client-side only. A soft skeleton fills the space while it mounts.
const CommandMap = dynamic(() => import("@/components/map/command-map").then((m) => m.CommandMap), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center rounded-2xl">
      <div className="skeleton h-full w-full rounded-2xl opacity-30" />
    </div>
  ),
});

const initialLayers: MapLayers = {
  incidents: true,
  shelters: true,
  hospitals: true,
  rescueTeams: true,
  evacuationRoutes: true,
};

/**
 * Full map workspace: the GIS map fills the available space, with
 * floating glass panels for layer toggles (top-right) and sector
 * selection (top-left) overlaid on top — matching the "floating
 * cards over a calm canvas" language used on the landing page.
 */
export function MapWorkspace() {
  const [layers, setLayers] = useState<MapLayers>(initialLayers);
  const [focusedIncident, setFocusedIncident] = useState<Incident | null>(null);

  const toggleLayer = (key: keyof MapLayers) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="relative flex-1 p-4 sm:p-6 lg:p-8">
      <GlassPanel className="command-map relative h-[calc(100vh-9rem)] w-full overflow-hidden p-0">
        <CommandMap layers={layers} focusedIncident={focusedIncident} />

        {/* Floating overlays */}
        <div className="pointer-events-none absolute inset-0 z-[400] p-4">
          <div className="pointer-events-auto flex items-start justify-between gap-4">
            <SectorSelector
              selectedId={focusedIncident?.id ?? null}
              onSelect={setFocusedIncident}
            />
            <MapLayerControl layers={layers} onToggle={toggleLayer} />
          </div>
        </div>
      </GlassPanel>
    </div>
  );
}
