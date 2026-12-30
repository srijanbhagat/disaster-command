"use client";

import { useState, useEffect } from "react";
import { Cross, Bed, AlertTriangle, CheckCircle2, XCircle, MapPin, Activity } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from "recharts";
import { GlassPanel } from "@/components/ui/glass-panel";
import { SectionShell } from "@/components/ui/section-shell";
import { OccupancyRing, ProgressBar } from "@/components/ui/progress";
import { Topbar } from "@/components/layout/topbar";
import { hospitals } from "@/lib/mock-data";
import { formatNumber } from "@/lib/utils";

interface TooltipPayload {
  payload: { name: string; fullName: string; occupied: number; available: number; capacity: number; pct: number };
}

function ChartTooltip({ active, payload }: { active?: boolean; payload?: TooltipPayload[] }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="glass-panel-strong rounded-xl p-3 text-xs shadow-xl border border-ink/10 dark:border-white/10 dark:bg-canvas-dark/95">
      <p className="font-bold text-ink dark:text-white">{d.fullName || d.name}</p>
      <div className="mt-1.5 space-y-1">
        <p className="text-accent-600 dark:text-accent-400 flex items-center justify-between gap-3">
          <span>Occupied:</span>
          <span className="font-semibold">{formatNumber(d.occupied)} ({d.pct}%)</span>
        </p>
        <p className="text-emerald-600 dark:text-emerald-400 flex items-center justify-between gap-3">
          <span>Available:</span>
          <span className="font-semibold">{formatNumber(d.available)}</span>
        </p>
        <p className="text-ink-muted flex items-center justify-between gap-3 border-t border-ink/10 dark:border-white/10 pt-1">
          <span>Total Capacity:</span>
          <span className="font-medium">{formatNumber(d.capacity)} beds</span>
        </p>
      </div>
    </div>
  );
}

function useDarkMode() {
  const [isDark, setIsDark] = useState(false);
  useEffect(() => {
    const check = () => setIsDark(document.documentElement.classList.contains("dark"));
    check();
    const observer = new MutationObserver(check);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);
  return isDark;
}

const getOccupancyColor = (pct: number) => {
  if (pct >= 85) return { text: "text-critical-600 dark:text-critical-400", hex: "#EF4444" };
  if (pct >= 65) return { text: "text-warning-600 dark:text-warning-400", hex: "#F59E0B" };
  if (pct >= 40) return { text: "text-accent-600 dark:text-blue-400", hex: "#2563EB" };
  return { text: "text-success-600 dark:text-emerald-400", hex: "#10B981" };
};

const getFacilityShortName = (name: string): string => {
  if (name.includes("New Delhi") || name.includes("Delhi")) return "AIIMS Delhi";
  if (name.includes("Gauhati")) return "Gauhati MCH";
  if (name.includes("Patna")) return "AIIMS Patna";
  if (name.includes("Calicut")) return "Calicut MCH";
  if (name.includes("SCB")) return "SCB Cuttack";
  if (name.includes("Rishikesh")) return "AIIMS Rishikesh";
  return name.split(" ")[0] || name;
};

export default function HospitalsPage() {
  const isDark = useDarkMode();
  const availableFill = isDark ? "#34D399" : "#10B981";
  const gridStroke = isDark ? "rgba(255,255,255,0.18)" : "rgba(15,23,42,0.15)";
  const tickColor = isDark ? "#CBD5E1" : "#475569";

  const totalBeds = hospitals.reduce((s, h) => s + h.bedCapacity, 0);
  const totalOccupied = hospitals.reduce((s, h) => s + h.bedsOccupied, 0);
  const totalICU = hospitals.reduce((s, h) => s + h.icuAvailable, 0);
  const overallPct = Math.round((totalOccupied / totalBeds) * 100);
  const criticalHospitals = hospitals.filter((h) => (h.bedsOccupied / h.bedCapacity) >= 0.85).length;

  const chartData = hospitals.map((h) => ({
    name: getFacilityShortName(h.name),
    fullName: h.name,
    occupied: h.bedsOccupied,
    available: h.bedCapacity - h.bedsOccupied,
    capacity: h.bedCapacity,
    pct: Math.round((h.bedsOccupied / h.bedCapacity) * 100),
  }));

  return (
    <>
      <Topbar title="Hospital capacity" subtitle="Bed availability, ICU status, and trauma readiness" />
      <SectionShell
        icon={Cross}
        iconColor="bg-[#7C3AED]"
        title="Hospitals"
        subtitle="Regional hospital network — live bed and ICU availability"
        stats={[
          { label: "Total beds", value: formatNumber(totalBeds), color: "default" },
          { label: "ICU beds available", value: totalICU, color: totalICU <= 10 ? "critical" : totalICU <= 20 ? "warning" : "success" },
          { label: "System occupancy", value: `${overallPct}%`, color: overallPct >= 90 ? "critical" : overallPct >= 75 ? "warning" : "success" },
        ]}
      >
        {/* Critical alert */}
        {criticalHospitals > 0 && (
          <div className="flex items-center gap-3 rounded-2xl border border-critical-200 bg-critical-50 px-4 py-3 dark:border-critical-800/40 dark:bg-critical-900/20">
            <AlertTriangle className="h-4 w-4 shrink-0 text-critical-600" />
            <p className="text-sm text-critical-700 dark:text-critical-400">
              <span className="font-semibold">{criticalHospitals} hospital{criticalHospitals > 1 ? "s" : ""}</span> above 85% bed occupancy. AI assistant recommends patient load-balancing to regional facilities.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* Hospital cards */}
          <div className="flex flex-col gap-4 lg:col-span-2">
            {hospitals.map((hospital) => {
              const pct = Math.round((hospital.bedsOccupied / hospital.bedCapacity) * 100);
              const available = hospital.bedCapacity - hospital.bedsOccupied;
              const occColor = getOccupancyColor(pct);

              return (
                <GlassPanel key={hospital.id} interactive className="p-5">
                  <div className="flex items-start gap-4">
                    <OccupancyRing value={pct} customColor={occColor.hex} size={72} sublabel="beds" />

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-ink dark:text-white">{hospital.name}</p>
                          <div className="mt-0.5 flex items-center gap-1.5 text-xs text-ink-muted">
                            <MapPin className="h-3 w-3" />
                            {hospital.region}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {hospital.traumaReady ? (
                            <span className="flex items-center gap-1 rounded-full bg-success-50 px-2 py-0.5 text-[11px] font-medium text-success-700 dark:bg-success-900/30 dark:text-success-400">
                              <CheckCircle2 className="h-3 w-3" /> Trauma ready
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 rounded-full bg-ink/[0.05] px-2 py-0.5 text-[11px] font-medium text-ink-muted dark:bg-white/[0.05]">
                              <XCircle className="h-3 w-3" /> Trauma offline
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="mt-3 grid grid-cols-4 gap-2 text-center">
                        {[
                          { label: "Occupied", value: formatNumber(hospital.bedsOccupied), color: occColor.text },
                          { label: "Available", value: formatNumber(available), color: "text-ink dark:text-white" },
                          { label: "Capacity", value: formatNumber(hospital.bedCapacity), color: "text-ink-muted" },
                          { label: "ICU avail.", value: hospital.icuAvailable, color: hospital.icuAvailable <= 3 ? "text-critical-600" : "text-success-600" },
                        ].map((stat) => (
                          <div key={stat.label} className="rounded-lg bg-ink/[0.03] py-1.5 dark:bg-white/[0.03]">
                            <p className={`text-sm font-semibold tabular-nums ${stat.color}`}>{stat.value}</p>
                            <p className="text-[10px] text-ink-muted">{stat.label}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-3">
                    <Bed className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
                    <ProgressBar value={pct} customColor={occColor.hex} className="flex-1" />
                    <Activity className={`h-3.5 w-3.5 shrink-0 ${occColor.text}`} />
                  </div>
                </GlassPanel>
              );
            })}
          </div>

          {/* Sidebar charts */}
          <div className="flex flex-col gap-4">
            {/* System overview ring */}
            <GlassPanel className="p-5">
              <p className="text-sm font-semibold text-ink dark:text-white">System occupancy</p>
              <div className="mt-4 flex items-center justify-center">
                <OccupancyRing value={overallPct} size={120} strokeWidth={10} sublabel="system" />
              </div>
              <div className="mt-4 space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-ink-muted">Total occupied</span>
                  <span className="font-medium text-ink dark:text-white">{formatNumber(totalOccupied)}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-ink-muted">Total available</span>
                  <span className="font-medium text-ink dark:text-white">{formatNumber(totalBeds - totalOccupied)}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-ink-muted">ICU beds free</span>
                  <span className={`font-medium ${totalICU <= 10 ? "text-critical-600" : "text-success-600"}`}>{totalICU}</span>
                </div>
              </div>
            </GlassPanel>

            {/* Bed comparison chart */}
            <GlassPanel className="p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-ink dark:text-white">Beds by facility</p>
                <div className="flex items-center gap-2.5 text-[10px] font-medium text-ink-muted dark:text-slate-400">
                  <span className="flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-accent-600" />
                    Occupied
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    Free
                  </span>
                </div>
              </div>
              <div className="mt-4 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartData}
                    layout="vertical"
                    margin={{ top: 2, right: 10, left: 4, bottom: 2 }}
                    barCategoryGap="18%"
                  >
                    <CartesianGrid horizontal={false} stroke={gridStroke} />
                    <XAxis type="number" hide />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={92}
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 10, fill: tickColor, fontWeight: 600 }}
                    />
                    <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(124,58,237,0.06)" }} />
                    <Bar dataKey="occupied" stackId="a" radius={[4, 0, 0, 4]} barSize={14}>
                      {chartData.map((d, i) => {
                        return <Cell key={i} fill={d.pct >= 90 ? "#EF4444" : d.pct >= 75 ? "#F59E0B" : "#7C3AED"} />;
                      })}
                    </Bar>
                    <Bar dataKey="available" stackId="a" fill={availableFill} radius={[0, 4, 4, 0]} barSize={14} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </GlassPanel>
          </div>
        </div>
      </SectionShell>
    </>
  );
}