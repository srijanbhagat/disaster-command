"use client";

import { LifeBuoy, MapPin, Users, Activity, Anchor, Stethoscope, Flame, Search, Truck } from "lucide-react";
import { motion } from "framer-motion";
import { GlassPanel } from "@/components/ui/glass-panel";
import { SectionShell } from "@/components/ui/section-shell";
import { Topbar } from "@/components/layout/topbar";
import { StatusBadge } from "@/components/ui/status-badge";
import { rescueTeams, incidents } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import type { RescueTeam } from "@/types";

const typeIcons: Record<RescueTeam["type"], React.ElementType> = {
  "flood-rescue": Anchor,
  "medical": Stethoscope,
  "fire": Flame,
  "search-and-rescue": Search,
  "logistics": Truck,
};

const typeLabels: Record<RescueTeam["type"], string> = {
  "flood-rescue": "Flood rescue",
  "medical": "Medical response",
  "fire": "Fire service",
  "search-and-rescue": "Search & rescue",
  "logistics": "Logistics",
};

const statusConfig: Record<RescueTeam["status"], { label: string; dot: string; bg: string; text: string }> = {
  deployed: {
    label: "Deployed",
    dot: "bg-critical-500",
    bg: "bg-critical-50 dark:bg-critical-900/30",
    text: "text-critical-700 dark:text-critical-400",
  },
  "en-route": {
    label: "En route",
    dot: "bg-warning-500",
    bg: "bg-warning-50 dark:bg-warning-900/30",
    text: "text-warning-700 dark:text-warning-400",
  },
  standby: {
    label: "Standby",
    dot: "bg-ink/30 dark:bg-white/30",
    bg: "bg-ink/[0.04] dark:bg-white/[0.04]",
    text: "text-ink-muted",
  },
  returning: {
    label: "Returning",
    dot: "bg-accent-500",
    bg: "bg-accent-50 dark:bg-accent-900/30",
    text: "text-accent-700 dark:text-accent-400",
  },
};

const incidentMap = Object.fromEntries(incidents.map((i) => [i.id, i]));

export default function RescueTeamsPage() {
  const deployed = rescueTeams.filter((t) => t.status === "deployed").length;
  const enRoute = rescueTeams.filter((t) => t.status === "en-route").length;
  const standby = rescueTeams.filter((t) => t.status === "standby").length;
  const totalPersonnel = rescueTeams.reduce((s, t) => s + t.personnel, 0);
  const deployedPersonnel = rescueTeams.filter((t) => t.status === "deployed" || t.status === "en-route").reduce((s, t) => s + t.personnel, 0);

  // Group by type for the type-breakdown strip
  const byType = Object.entries(
    rescueTeams.reduce<Record<string, number>>((acc, t) => {
      acc[t.type] = (acc[t.type] ?? 0) + 1;
      return acc;
    }, {})
  );

  return (
    <>
      <Topbar title="Rescue teams" subtitle="Live deployment status across all operational units" />
      <SectionShell
        icon={LifeBuoy}
        iconColor="bg-warning-600"
        title="Rescue teams"
        subtitle="All units — positions, assignments, and personnel strength"
        stats={[
          { label: "Deployed", value: deployed, color: "critical" },
          { label: "En route", value: enRoute, color: "warning" },
          { label: "Standby", value: standby, color: "success" },
          { label: "Personnel active", value: deployedPersonnel, color: "accent" },
        ]}
      >
        {/* Type breakdown strip */}
        <div className="flex flex-wrap gap-3">
          {byType.map(([type, count]) => {
            const Icon = typeIcons[type as RescueTeam["type"]];
            return (
              <GlassPanel key={type} className="flex items-center gap-2.5 px-4 py-2.5">
                <Icon className="h-3.5 w-3.5 text-ink-muted" />
                <span className="text-xs font-medium text-ink dark:text-ink-inverse">{typeLabels[type as RescueTeam["type"]]}</span>
                <span className="text-xs text-ink-muted">×{count}</span>
              </GlassPanel>
            );
          })}
          <GlassPanel className="flex items-center gap-2.5 px-4 py-2.5">
            <Users className="h-3.5 w-3.5 text-ink-muted" />
            <span className="text-xs font-medium text-ink dark:text-ink-inverse">Total personnel</span>
            <span className="text-xs font-semibold text-accent-600">{totalPersonnel}</span>
          </GlassPanel>
        </div>

        {/* Team cards */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {rescueTeams.map((team, i) => {
            const Icon = typeIcons[team.type];
            const status = statusConfig[team.status];
            const assignedIncident = team.assignedIncidentId ? incidentMap[team.assignedIncidentId] : null;

            return (
              <motion.div
                key={team.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: i * 0.05 }}
              >
                <GlassPanel interactive className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ink/[0.04] dark:bg-white/[0.04]">
                        <Icon className="h-4 w-4 text-ink-muted" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-ink dark:text-ink-inverse">{team.name}</p>
                        <p className="mt-0.5 text-xs text-ink-muted">{typeLabels[team.type]}</p>
                      </div>
                    </div>

                    {/* Status badge */}
                    <StatusBadge status={team.status} />
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div className="flex items-center gap-2 text-xs text-ink-muted">
                      <Users className="h-3.5 w-3.5" />
                      <span><span className="font-medium text-ink dark:text-ink-inverse">{team.personnel}</span> personnel</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-ink-muted">
                      <MapPin className="h-3.5 w-3.5" />
                      <span className="font-mono text-[11px]">{team.lat.toFixed(3)}°N, {team.lng.toFixed(3)}°E</span>
                    </div>
                  </div>

                  {assignedIncident && (
                    <div className="mt-3 flex items-center gap-2 rounded-xl border border-ink/5 bg-ink/[0.02] px-3 py-2 dark:border-white/5 dark:bg-white/[0.02]">
                      <Activity className="h-3.5 w-3.5 shrink-0 text-critical-600" />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-ink dark:text-ink-inverse">
                          {assignedIncident.title}
                        </p>
                        <p className="text-[11px] text-ink-muted">{assignedIncident.id} · {assignedIncident.district}</p>
                      </div>
                    </div>
                  )}

                  {!assignedIncident && team.status === "standby" && (
                    <div className="mt-3 flex items-center gap-2 rounded-xl border border-dashed border-ink/10 px-3 py-2 dark:border-white/10">
                      <p className="text-xs text-ink-muted">Awaiting assignment</p>
                    </div>
                  )}
                </GlassPanel>
              </motion.div>
            );
          })}
        </div>
      </SectionShell>
    </>
  );
}
