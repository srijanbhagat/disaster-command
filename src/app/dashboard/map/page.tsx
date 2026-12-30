"use client";

import { Topbar } from "@/components/layout/topbar";
import { MapWorkspace } from "@/components/map/map-workspace";

/**
 * /dashboard/map — the primary GIS-style command map. Per the design
 * brief this is the most important component in the platform, so it
 * gets a dedicated full-height route rather than being squeezed into
 * the overview grid.
 */
export default function MapPage() {
  return (
    <>
      <Topbar
        title="Live command map"
        subtitle="Emergency zones, shelters, hospitals, rescue teams & evacuation routes"
      />
      <MapWorkspace />
    </>
  );
}
