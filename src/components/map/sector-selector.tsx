"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Search, Compass, RotateCcw } from "lucide-react";
import { GlassPanel } from "@/components/ui/glass-panel";
import { StatusBadge } from "@/components/ui/status-badge";
import { incidents } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import type { Incident } from "@/types";

interface SectorSelectorProps {
  selectedId: string | null;
  onSelect: (incident: Incident | null) => void;
}

/**
 * Floating list of active/monitored incidents, used to focus the map
 * camera on a specific sector. Dual-mode support for high contrast in
 * both Light and Dark themes.
 */
export function SectorSelector({ selectedId, onSelect }: SectorSelectorProps) {
  const [filter, setFilter] = useState("");
  const relevant = incidents.filter((i) => i.status !== "resolved");

  const filteredIncidents = relevant.filter((inc) => {
    if (!filter.trim()) return true;
    const q = filter.toLowerCase();
    return (
      inc.district.toLowerCase().includes(q) ||
      inc.title.toLowerCase().includes(q) ||
      inc.region.toLowerCase().includes(q)
    );
  });

  return (
    <GlassPanel strong className="w-64 sm:w-72 p-3 shadow-xl">
      <div className="flex items-center justify-between px-1 pb-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-white">
          <Compass className="h-4 w-4 text-accent-600 dark:text-accent-400" />
          <span>Active Sectors ({relevant.length})</span>
        </div>
        {selectedId && (
          <button
            onClick={() => onSelect(null)}
            className="flex items-center gap-1 text-[11px] font-medium text-accent-600 hover:text-accent-700 dark:text-accent-400 dark:hover:text-accent-300 transition-colors"
          >
            <RotateCcw className="h-3 w-3" />
            Reset Map
          </button>
        )}
      </div>

      {/* Minimal Search Input */}
      <div className="relative mb-1.5">
        <Search className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500 dark:text-slate-400" />
        <input
          type="search"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Filter sectors…"
          className="h-7.5 w-full rounded-lg border border-slate-200/60 dark:border-white/10 bg-slate-100/50 dark:bg-white/5 pl-7 pr-2 text-[11px] text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-accent-500/50"
        />
      </div>

      {/* Scrollable List Container */}
      <div className="max-h-64 sm:max-h-[calc(100vh-18rem)] overflow-y-auto thin-scrollbar pr-1.5 space-y-1">
        {filteredIncidents.length === 0 ? (
          <p className="py-4 text-center text-xs text-slate-600 dark:text-slate-400">
            No sectors match &ldquo;{filter}&rdquo;
          </p>
        ) : (
          filteredIncidents.map((incident, i) => (
            <motion.button
              key={incident.id}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.25, delay: i * 0.03 }}
              onClick={() => onSelect(incident)}
              className={cn(
                "w-full rounded-lg px-2.5 py-2 text-left transition-colors",
                selectedId === incident.id
                  ? "bg-accent-500/15 text-accent-800 dark:bg-accent-500/20 dark:text-white font-semibold"
                  : "hover:bg-slate-900/5 dark:hover:bg-white/[0.06] text-slate-900 dark:text-white"
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                  {incident.district}
                </p>
                <StatusBadge severity={incident.severity} pulse={incident.severity === "critical"} />
              </div>
              <p className="mt-0.5 truncate text-[11px] text-slate-600 dark:text-slate-300 font-medium">
                {incident.title}
              </p>
            </motion.button>
          ))
        )}
      </div>
    </GlassPanel>
  );
}
