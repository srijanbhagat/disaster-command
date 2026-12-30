"use client";

import { motion } from "framer-motion";
import { AlertTriangle, ChevronRight, Users } from "lucide-react";
import { GlassPanel } from "@/components/ui/glass-panel";
import { StatusBadge } from "@/components/ui/status-badge";
import { incidents } from "@/lib/mock-data";
import { formatNumber, timeAgo } from "@/lib/utils";

const typeLabels: Record<string, string> = {
  flood: "Flood",
  earthquake: "Earthquake",
  cyclone: "Cyclone",
  wildfire: "Wildfire",
  landslide: "Landslide",
  heatwave: "Heatwave",
  drought: "Drought",
};

/**
 * Scrollable feed of live incidents, ordered by recency. Each row
 * surfaces the severity, district, affected population, and time
 * since report — the minimum information a duty officer needs to
 * triage at a glance.
 */
export function IncidentFeed() {
  const sorted = [...incidents].sort(
    (a, b) => new Date(b.reportedAt).getTime() - new Date(a.reportedAt).getTime()
  );

  return (
    <GlassPanel className="flex h-full flex-col p-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-ink dark:text-ink-inverse">
            Live incident monitoring
          </h2>
          <p className="text-xs text-ink-muted">
            {incidents.filter((i) => i.status === "active").length} active ·{" "}
            {incidents.filter((i) => i.status === "monitoring").length} monitoring
          </p>
        </div>
        <button className="flex items-center gap-1 text-xs font-medium text-accent-600 hover:text-accent-700 dark:text-accent-400">
          View all
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="mt-4 flex flex-1 flex-col gap-2 overflow-y-auto thin-scrollbar pr-1">
        {sorted.map((incident, i) => (
          <motion.div
            key={incident.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: i * 0.05 }}
            className="group rounded-xl border border-transparent p-3 transition-colors hover:border-ink/5 hover:bg-ink/[0.03] dark:hover:border-white/5 dark:hover:bg-white/[0.03]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div
                  className={
                    incident.severity === "critical"
                      ? "mt-0.5 rounded-lg bg-critical-50 p-1.5 dark:bg-critical-900/30"
                      : incident.severity === "warning"
                      ? "mt-0.5 rounded-lg bg-warning-50 p-1.5 dark:bg-warning-900/30"
                      : "mt-0.5 rounded-lg bg-success-50 p-1.5 dark:bg-success-900/30"
                  }
                >
                  <AlertTriangle
                    className={
                      incident.severity === "critical"
                        ? "h-3.5 w-3.5 text-critical-600 dark:text-critical-400"
                        : incident.severity === "warning"
                        ? "h-3.5 w-3.5 text-warning-600 dark:text-warning-400"
                        : "h-3.5 w-3.5 text-success-600 dark:text-success-400"
                    }
                  />
                </div>
                <div>
                  <p className="text-sm font-medium text-ink dark:text-ink-inverse">
                    {incident.title}
                  </p>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    {typeLabels[incident.type]} · {incident.district}, {incident.region}
                  </p>
                </div>
              </div>
              <StatusBadge
                severity={incident.severity}
                pulse={incident.severity === "critical"}
              />
            </div>

            <div className="mt-2 flex items-center gap-4 pl-9 text-xs text-ink-muted">
              {incident.affectedPopulation > 0 && (
                <span className="flex items-center gap-1">
                  <Users className="h-3 w-3" />
                  {formatNumber(incident.affectedPopulation)} affected
                </span>
              )}
              <span>{timeAgo(new Date(incident.reportedAt))}</span>
            </div>
          </motion.div>
        ))}
      </div>
    </GlassPanel>
  );
}
