"use client";

import { useState } from "react";
import {
  Tent,
  Users,
  MapPin,
  Package,
  AlertTriangle,
  Search,
  Plus,
  Minus,
  Truck,
  CheckCircle2,
  Filter,
} from "lucide-react";
import { GlassPanel } from "@/components/ui/glass-panel";
import { SectionShell } from "@/components/ui/section-shell";
import { OccupancyRing, ProgressBar } from "@/components/ui/progress";
import { Topbar } from "@/components/layout/topbar";
import { shelters as initialShelters } from "@/lib/mock-data";
import { formatNumber } from "@/lib/utils";
import type { Shelter } from "@/types";

const resourceTagColors: Record<string, string> = {
  "Drinking water": "bg-accent-50 text-accent-700 dark:bg-accent-900/30 dark:text-accent-400",
  "Medical aid": "bg-critical-50 text-critical-700 dark:bg-critical-900/30 dark:text-critical-400",
  "Dry rations": "bg-warning-50 text-warning-700 dark:bg-warning-900/30 dark:text-warning-400",
  Tents: "bg-ink/[0.05] text-ink-muted dark:bg-white/[0.05]",
  "Cooked meals": "bg-success-50 text-success-700 dark:bg-success-900/30 dark:text-success-400",
  Generators: "bg-ink/[0.05] text-ink-muted dark:bg-white/[0.05]",
};

const getOccupancyColor = (pct: number) => {
  if (pct >= 85) return { text: "text-critical-600 dark:text-critical-400", hex: "#EF4444" };
  if (pct >= 65) return { text: "text-warning-600 dark:text-warning-400", hex: "#F59E0B" };
  if (pct >= 40) return { text: "text-accent-600 dark:text-blue-400", hex: "#2563EB" };
  return { text: "text-success-600 dark:text-emerald-400", hex: "#10B981" };
};

export default function SheltersPage() {
  const [shelterList, setShelterList] = useState<Shelter[]>(initialShelters);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterMode, setFilterMode] = useState<"all" | "high" | "available">("all");
  const [activeNotification, setActiveNotification] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setActiveNotification(msg);
    setTimeout(() => setActiveNotification(null), 3000);
  };

  const handleAdjustOccupancy = (id: string, delta: number) => {
    setShelterList((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        const newOcc = Math.max(0, Math.min(s.capacity, s.occupancy + delta));
        showToast(
          `${delta > 0 ? `+${delta}` : delta} evacuees recorded at ${s.name}`
        );
        return { ...s, occupancy: newOcc };
      })
    );
  };

  const handleDispatchSupply = (shelterName: string) => {
    showToast(`Supply convoy dispatched to ${shelterName}`);
  };

  const totalCapacity = shelterList.reduce((s, sh) => s + sh.capacity, 0);
  const totalOccupancy = shelterList.reduce((s, sh) => s + sh.occupancy, 0);
  const overallPct = Math.round((totalOccupancy / totalCapacity) * 100);
  const nearCapacityCount = shelterList.filter(
    (s) => s.occupancy / s.capacity >= 0.85
  ).length;

  const filteredShelters = shelterList.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.region.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.resources.some((r) => r.toLowerCase().includes(searchQuery.toLowerCase()));

    const pct = s.occupancy / s.capacity;
    if (filterMode === "high") return matchesSearch && pct >= 0.85;
    if (filterMode === "available") return matchesSearch && pct < 0.85;
    return matchesSearch;
  });

  return (
    <>
      <Topbar title="Shelter management" subtitle="Relief camps and emergency accommodation" />
      <SectionShell
        icon={Tent}
        iconColor="bg-accent-600"
        title="Shelters"
        subtitle="Live occupancy and resource status across all active relief camps"
        stats={[
          { label: "Active camps", value: shelterList.length, color: "accent" },
          { label: "Total occupancy", value: formatNumber(totalOccupancy), color: "default" },
          {
            label: "Overall capacity",
            value: `${overallPct}%`,
            color: overallPct >= 85 ? "critical" : overallPct >= 70 ? "warning" : "success",
          },
        ]}
      >
        {/* Toast notification */}
        {activeNotification && (
          <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-xs font-medium text-white shadow-2xl dark:bg-white dark:text-slate-900 animate-in fade-in slide-in-from-bottom-3">
            <CheckCircle2 className="h-4 w-4 text-emerald-400 dark:text-emerald-600 shrink-0" />
            <span>{activeNotification}</span>
          </div>
        )}

        {/* Near-capacity warning */}
        {nearCapacityCount > 0 && (
          <div className="flex items-center gap-3 rounded-2xl border border-warning-200 bg-warning-50 px-4 py-3 dark:border-warning-800/40 dark:bg-warning-900/20">
            <AlertTriangle className="h-4 w-4 shrink-0 text-warning-600" />
            <p className="text-sm text-warning-700 dark:text-warning-400">
              <span className="font-semibold">
                {nearCapacityCount} camp{nearCapacityCount > 1 ? "s" : ""}
              </span>{" "}
              approaching capacity (≥85%). Consider activating overflow facilities.
            </p>
          </div>
        )}

        {/* Filter and Search Bar */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="text"
              placeholder="Search camp, district, or resource..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-ink/10 bg-ink/[0.02] py-2 pl-9 pr-4 text-xs text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-accent-500/50 dark:border-white/10 dark:bg-white/[0.04] dark:text-ink-inverse"
            />
          </div>

          <div className="flex items-center gap-1.5 rounded-xl border border-ink/10 bg-ink/[0.02] p-1 dark:border-white/10 dark:bg-white/[0.04]">
            <Filter className="ml-2 h-3.5 w-3.5 text-ink-muted" />
            <button
              onClick={() => setFilterMode("all")}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                filterMode === "all"
                  ? "bg-white text-slate-900 shadow-sm dark:bg-white/15 dark:text-white"
                  : "text-ink-muted hover:text-ink dark:hover:text-white"
              }`}
            >
              All ({shelterList.length})
            </button>
            <button
              onClick={() => setFilterMode("high")}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                filterMode === "high"
                  ? "bg-critical-500 text-white shadow-sm"
                  : "text-ink-muted hover:text-critical-600 dark:hover:text-critical-400"
              }`}
            >
              High Occupancy ({shelterList.filter((s) => s.occupancy / s.capacity >= 0.85).length})
            </button>
            <button
              onClick={() => setFilterMode("available")}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                filterMode === "available"
                  ? "bg-success-600 text-white shadow-sm"
                  : "text-ink-muted hover:text-success-600 dark:hover:text-emerald-400"
              }`}
            >
              Available Space
            </button>
          </div>
        </div>

        {/* Shelter cards grid */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredShelters.map((shelter) => {
            const pct = Math.round((shelter.occupancy / shelter.capacity) * 100);
            const available = shelter.capacity - shelter.occupancy;
            const occColor = getOccupancyColor(pct);

            return (
              <GlassPanel key={shelter.id} interactive className="p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-start gap-4">
                    {/* Occupancy ring */}
                    <OccupancyRing value={pct} customColor={occColor.hex} size={72} />

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold leading-snug text-ink dark:text-ink-inverse">
                        {shelter.name}
                      </p>
                      <div className="mt-1 flex items-center gap-1.5 text-xs text-ink-muted">
                        <MapPin className="h-3 w-3" />
                        {shelter.region}
                      </div>

                      <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                        {[
                          {
                            label: "Occupied",
                            value: formatNumber(shelter.occupancy),
                            color: occColor.text,
                          },
                          {
                            label: "Available",
                            value: formatNumber(available),
                            color: "text-ink dark:text-ink-inverse",
                          },
                          {
                            label: "Capacity",
                            value: formatNumber(shelter.capacity),
                            color: "text-ink-muted",
                          },
                        ].map((stat) => (
                          <div
                            key={stat.label}
                            className="rounded-lg bg-ink/[0.03] py-1.5 dark:bg-white/[0.03]"
                          >
                            <p className={`text-sm font-semibold tabular-nums ${stat.color}`}>
                              {stat.value}
                            </p>
                            <p className="text-[10px] text-ink-muted">{stat.label}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="mt-4">
                    <ProgressBar value={pct} customColor={occColor.hex} showValue label="Occupancy" />
                  </div>

                  {/* Resource tags */}
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {shelter.resources.map((r) => (
                      <span
                        key={r}
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                          resourceTagColors[r] ?? "bg-ink/[0.05] text-ink-muted"
                        }`}
                      >
                        <Package className="h-2.5 w-2.5" />
                        {r}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Quick Action Controls */}
                <div className="mt-4 pt-3 border-t border-ink/10 dark:border-white/10 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    <span className="text-[11px] text-ink-muted mr-1 font-medium">Intake:</span>
                    <button
                      onClick={() => handleAdjustOccupancy(shelter.id, -25)}
                      disabled={shelter.occupancy <= 0}
                      className="inline-flex items-center justify-center rounded-lg border border-ink/10 bg-ink/[0.03] p-1.5 text-xs text-ink hover:bg-ink/[0.08] disabled:opacity-40 dark:border-white/10 dark:bg-white/[0.05] dark:text-white dark:hover:bg-white/10 transition-colors"
                      title="Outflow -25 evacuees"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <button
                      onClick={() => handleAdjustOccupancy(shelter.id, 25)}
                      disabled={shelter.occupancy >= shelter.capacity}
                      className="inline-flex items-center justify-center rounded-lg border border-ink/10 bg-ink/[0.03] p-1.5 text-xs text-ink hover:bg-ink/[0.08] disabled:opacity-40 dark:border-white/10 dark:bg-white/[0.05] dark:text-white dark:hover:bg-white/10 transition-colors"
                      title="Intake +25 evacuees"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>

                  <button
                    onClick={() => handleDispatchSupply(shelter.name)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-accent-600/10 px-2.5 py-1.5 text-xs font-semibold text-accent-700 hover:bg-accent-600/20 dark:bg-accent-500/20 dark:text-accent-400 dark:hover:bg-accent-500/30 transition-colors"
                  >
                    <Truck className="h-3.5 w-3.5" />
                    <span>Dispatch Supply</span>
                  </button>
                </div>
              </GlassPanel>
            );
          })}
        </div>

        {/* Summary table */}
        <GlassPanel className="p-5">
          <p className="mb-4 text-sm font-semibold text-ink dark:text-ink-inverse">Capacity overview</p>
          <div className="flex flex-col gap-4">
            {shelterList.map((shelter) => {
              const pct = Math.round((shelter.occupancy / shelter.capacity) * 100);
              const occColor = getOccupancyColor(pct);
              return (
                <div key={shelter.id} className="grid grid-cols-[1fr_100px_160px_60px] items-center gap-4">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink dark:text-ink-inverse">
                      {shelter.region} camp
                    </p>
                    <p className="truncate text-xs text-ink-muted">{shelter.name}</p>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-ink-muted justify-end">
                    <Users className="h-3 w-3" />
                    {formatNumber(shelter.occupancy)} / {formatNumber(shelter.capacity)}
                  </div>
                  <ProgressBar value={pct} customColor={occColor.hex} />
                  <p className={`text-right text-sm font-semibold tabular-nums ${occColor.text}`}>
                    {pct}%
                  </p>
                </div>
              );
            })}
          </div>
        </GlassPanel>
      </SectionShell>
    </>
  );
}

