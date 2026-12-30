"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity,
  AlertTriangle,
  Calendar,
  ChevronRight,
  MapPin,
  Users,
  X,
  Waves,
  Mountain,
  Wind,
  Flame,
  Thermometer,
  CloudRain,
} from "lucide-react";
import { GlassPanel } from "@/components/ui/glass-panel";
import { StatusBadge } from "@/components/ui/status-badge";
import { SectionShell } from "@/components/ui/section-shell";
import { incidents } from "@/lib/mock-data";
import { cn, formatNumber, timeAgo } from "@/lib/utils";
import type { Incident } from "@/types";
import { Topbar } from "@/components/layout/topbar";

const typeIcons: Record<string, React.ElementType> = {
  flood: Waves,
  earthquake: Mountain,
  cyclone: Wind,
  wildfire: Flame,
  landslide: Mountain,
  heatwave: Thermometer,
  drought: CloudRain,
};

const typeLabels: Record<string, string> = {
  flood: "Flood",
  earthquake: "Earthquake",
  cyclone: "Cyclone",
  wildfire: "Wildfire",
  landslide: "Landslide",
  heatwave: "Heatwave",
  drought: "Drought",
};

const statusLabels: Record<string, string> = {
  active: "Active",
  monitoring: "Monitoring",
  contained: "Contained",
  resolved: "Resolved",
};

function IncidentDetailPanel({ incident, onClose }: { incident: Incident; onClose: () => void }) {
  const TypeIcon = typeIcons[incident.type] ?? AlertTriangle;

  return (
    <motion.div
      initial={{ opacity: 0, x: 32 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 32 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
    >
      <GlassPanel strong className="sticky top-24 flex flex-col gap-4 p-5">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <div className={`rounded-xl p-2 ${incident.severity === "critical" ? "bg-critical-50 dark:bg-critical-900/30" :
              incident.severity === "warning" ? "bg-warning-50 dark:bg-warning-900/30" :
                "bg-success-50 dark:bg-success-900/30"
              }`}>
              <TypeIcon className={`h-4.5 w-4.5 ${incident.severity === "critical" ? "text-critical-600 dark:text-critical-400" :
                incident.severity === "warning" ? "text-warning-600 dark:text-warning-400" :
                  "text-success-600 dark:text-success-400"
                }`} />
            </div>
            <StatusBadge severity={incident.severity} pulse={incident.severity === "critical"} />
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-ink-muted hover:bg-ink/5 dark:hover:bg-white/5"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div>
          <p className="text-xs font-medium text-ink-muted">{incident.id}</p>
          <h3 className="mt-1 text-base font-semibold text-ink dark:text-ink-inverse">{incident.title}</h3>
          <p className="mt-1 text-sm leading-relaxed text-ink-muted">{incident.description}</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {[
            { label: "Type", value: typeLabels[incident.type], icon: TypeIcon },
            { label: "Status", value: statusLabels[incident.status], icon: Activity },
            { label: "District", value: incident.district, icon: MapPin },
            { label: "Region", value: incident.region, icon: MapPin },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="rounded-xl bg-ink/[0.03] p-3 dark:bg-white/[0.03]">
              <div className="flex items-center gap-1.5 text-xs text-ink-muted">
                <Icon className="h-3 w-3" />
                {label}
              </div>
              <p className="mt-1 text-sm font-medium text-ink dark:text-ink-inverse">{value}</p>
            </div>
          ))}
        </div>

        <div className="rounded-xl bg-ink/[0.03] p-3 dark:bg-white/[0.03]">
          <div className="flex items-center gap-1.5 text-xs text-ink-muted">
            <Users className="h-3 w-3" />
            Affected population
          </div>
          <p className="mt-1 text-xl font-semibold text-ink dark:text-ink-inverse">
            {incident.affectedPopulation > 0 ? formatNumber(incident.affectedPopulation) : "—"}
          </p>
        </div>

        <div className="rounded-xl bg-ink/[0.03] p-3 dark:bg-white/[0.03]">
          <div className="flex items-center gap-1.5 text-xs text-ink-muted">
            <Calendar className="h-3 w-3" />
            Reported
          </div>
          <p className="mt-1 text-sm font-medium text-ink dark:text-ink-inverse">
            {new Date(incident.reportedAt).toLocaleString("en-IN", {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </p>
          <p className="mt-0.5 text-xs text-ink-muted">{timeAgo(new Date(incident.reportedAt))}</p>
        </div>

        <div className="rounded-xl bg-ink/[0.03] p-3 dark:bg-white/[0.03]">
          <p className="text-xs text-ink-muted">Coordinates</p>
          <p className="mt-1 font-mono text-sm text-ink-muted">
            {incident.lat.toFixed(4)}°N, {incident.lng.toFixed(4)}°E
          </p>
        </div>
      </GlassPanel>
    </motion.div>
  );
}

function IncidentsContent() {
  const searchParams = useSearchParams();
  const incidentIdParam = searchParams ? searchParams.get("id") : null;

  const [selected, setSelected] = useState<Incident | null>(() => {
    if (incidentIdParam) {
      return incidents.find((i) => i.id === incidentIdParam) ?? null;
    }
    return null;
  });

  useEffect(() => {
    if (incidentIdParam) {
      const match = incidents.find((i) => i.id === incidentIdParam);
      if (match) setSelected(match);
    }
  }, [incidentIdParam]);

  const [filter, setFilter] = useState<"all" | "active" | "monitoring" | "resolved">("all");

  const filtered = incidents.filter((i) => filter === "all" || i.status === filter);
  const counts = {
    active: incidents.filter((i) => i.status === "active").length,
    monitoring: incidents.filter((i) => i.status === "monitoring").length,
    resolved: incidents.filter((i) => i.status === "resolved" || i.status === "contained").length,
  };

  return (
    <>
      <Topbar title="Incident monitoring" subtitle="All reported events across the region" />
      <SectionShell
        icon={Activity}
        iconColor="bg-critical-600"
        title="Incidents"
        subtitle="Live feed of all reported emergency events"
        stats={[
          { label: "Active", value: counts.active, color: "critical" },
          { label: "Monitoring", value: counts.monitoring, color: "warning" },
          { label: "Resolved", value: counts.resolved, color: "success" },
        ]}
      >
        {/* Filter tabs with smooth sliding layoutId spring animation */}
        <div className="relative flex gap-1 rounded-[14px] border border-ink/5 bg-canvas/30 p-1 dark:border-white/5 dark:bg-white/5 self-start">
          {(["all", "active", "monitoring", "resolved"] as const).map((f) => {
            const isSelected = filter === f;
            return (
              <motion.button
                key={f}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setFilter(f)}
                className="relative rounded-xl px-3.5 py-1.5 text-xs font-medium capitalize transition-colors"
              >
                {isSelected && (
                  <motion.span
                    layoutId="incidentsFilterPill"
                    className="absolute inset-0 rounded-xl bg-accent-600 dark:bg-accent-500 shadow-md"
                    transition={{ type: "spring", stiffness: 450, damping: 30 }}
                  />
                )}
                <span
                  className={cn(
                    "relative z-10 transition-colors",
                    isSelected
                      ? "text-white font-semibold"
                      : "text-ink-muted hover:text-ink dark:hover:text-ink-inverse"
                  )}
                >
                  {f === "all" ? `All (${incidents.length})` : f}
                </span>
              </motion.button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* Incident list */}
          <div className="flex flex-col gap-3 lg:col-span-2">
            <AnimatePresence mode="wait">
              <motion.div
                key={filter}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col gap-3"
              >
                {filtered.map((incident, i) => {
                  const TypeIcon = typeIcons[incident.type] ?? AlertTriangle;
                  const isSelected = selected?.id === incident.id;
                  return (
                    <motion.div
                      key={incident.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: i * 0.05 }}
                    >
                      <GlassPanel
                        interactive
                        className={`cursor-pointer p-4 transition-colors ${isSelected ? "border-accent-300/60 dark:border-accent-700/40" : ""}`}
                        onClick={() => setSelected(isSelected ? null : incident)}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-start gap-3 min-w-0 flex-1">
                            <div className={`mt-0.5 shrink-0 rounded-xl p-2 ${incident.severity === "critical" ? "bg-critical-50 dark:bg-critical-900/30" :
                              incident.severity === "warning" ? "bg-warning-50 dark:bg-warning-900/30" :
                                "bg-success-50 dark:bg-success-900/30"
                              }`}>
                              <TypeIcon className={`h-4 w-4 ${incident.severity === "critical" ? "text-critical-600" :
                                incident.severity === "warning" ? "text-warning-600" :
                                  "text-success-600"
                                }`} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-semibold text-ink dark:text-ink-inverse truncate">{incident.title}</p>
                              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted">
                                <span className="flex items-center gap-1"><MapPin className="h-3 w-3 shrink-0" />{incident.district}, {incident.region}</span>
                                {incident.affectedPopulation > 0 && (
                                  <span className="flex items-center gap-1"><Users className="h-3 w-3 shrink-0" />{formatNumber(incident.affectedPopulation)} affected</span>
                                )}
                                <span>{timeAgo(new Date(incident.reportedAt))}</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0 self-center">
                            <StatusBadge severity={incident.severity} pulse={incident.severity === "critical"} />
                            <ChevronRight className={`h-4 w-4 text-ink-muted transition-transform shrink-0 ${isSelected ? "rotate-90" : ""}`} />
                          </div>
                        </div>
                      </GlassPanel>
                    </motion.div>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Detail panel */}
          <div className="lg:col-span-1">
            <AnimatePresence mode="wait">
              {selected ? (
                <IncidentDetailPanel
                  key={selected.id}
                  incident={selected}
                  onClose={() => setSelected(null)}
                />
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex h-48 items-center justify-center rounded-2xl border border-dashed border-ink/10 dark:border-white/10"
                >
                  <p className="text-sm text-ink-muted">Select an incident to view details</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </SectionShell>
    </>
  );
}

export default function IncidentsPage() {
  return (
    <Suspense fallback={null}>
      <IncidentsContent />
    </Suspense>
  );
}
