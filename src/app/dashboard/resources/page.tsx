"use client";

import { useState, useEffect } from "react";
import { Boxes, Anchor, Users, Truck, Cross, Droplets, Zap } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from "recharts";
import { GlassPanel } from "@/components/ui/glass-panel";
import { ProgressBar } from "@/components/ui/progress";
import { SectionShell } from "@/components/ui/section-shell";
import { Topbar } from "@/components/layout/topbar";
import { resourceAllocations } from "@/lib/mock-data";
import { formatNumber } from "@/lib/utils";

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

function UtilizationRing({ value }: { value: number }) {
  const r = 60;
  const circumference = 2 * Math.PI * r;
  const offset = circumference * (1 - value / 100);
  const color = value >= 85 ? "#EF4444" : value >= 65 ? "#F59E0B" : value >= 40 ? "#2563EB" : "#10B981";

  return (
    <div className="flex items-center justify-center" style={{ height: "13rem" }}>
      <svg width="160" height="160" viewBox="0 0 160 160">
        <circle cx="80" cy="80" r={r} fill="none" stroke="currentColor" className="text-slate-200 dark:text-slate-700/60" strokeWidth="14" />
        <circle
          cx="80" cy="80" r={r} fill="none"
          stroke={color} strokeWidth="14"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform="rotate(-90 80 80)"
          style={{ transition: "stroke-dashoffset 0.8s ease" }}
        />
      </svg>
    </div>
  );
}

const categoryIcons: Record<string, React.ElementType> = {
  "Rescue boats": Anchor,
  "NDRF / SDRF personnel": Users,
  "Relief vehicles": Truck,
  "Medical units": Cross,
  "Drinking water tankers": Droplets,
  "Generators": Zap,
};

const utilizationData = resourceAllocations.map((r) => ({
  ...r,
  utilizationPct: Math.round((r.deployed / r.total) * 100),
}));

interface TooltipProps {
  active?: boolean;
  payload?: Array<{ payload: typeof utilizationData[0] }>;
  label?: string;
}

function ChartTooltip({ active, payload }: TooltipProps) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="glass-panel-strong rounded-xl px-3 py-2 text-xs">
      <p className="font-semibold text-ink dark:text-ink-inverse">{d.category}</p>
      <div className="mt-1 space-y-0.5">
        <p className="text-accent-600 dark:text-blue-400 font-medium">Deployed: <span className="font-semibold">{d.deployed}</span></p>
        <p className="text-emerald-600 dark:text-emerald-400 font-medium">Available: <span className="font-semibold">{d.available}</span></p>
        <p className="text-ink-muted">Utilization: <span className="font-medium text-ink dark:text-ink-inverse">{d.utilizationPct}%</span></p>
      </div>
    </div>
  );
}

export default function ResourcesPage() {
  const isDark = useDarkMode();
  const deployedFill = isDark ? "#3B82F6" : "#2563EB";
  const availableFill = isDark ? "#34D399" : "#10B981";
  const gridStroke = isDark ? "rgba(255,255,255,0.18)" : "rgba(15,23,42,0.15)";
  const tickColor = isDark ? "#CBD5E1" : "#475569";

  const totalDeployed = resourceAllocations.reduce((s, r) => s + r.deployed, 0);
  const totalAvailable = resourceAllocations.reduce((s, r) => s + r.available, 0);
  const totalAll = resourceAllocations.reduce((s, r) => s + r.total, 0);
  const overallUtil = Math.round((totalDeployed / totalAll) * 100);

  return (
    <>
      <Topbar title="Resource allocation" subtitle="Deployed vs. available across all categories" />
      <SectionShell
        icon={Boxes}
        iconColor="bg-accent-600"
        title="Resources"
        subtitle="Live deployment status by category"
        stats={[
          { label: "Total deployed", value: formatNumber(totalDeployed), color: "accent" },
          { label: "Available", value: formatNumber(totalAvailable), color: "success" },
          { label: "Utilization", value: `${overallUtil}%`, color: overallUtil >= 85 ? "critical" : overallUtil >= 70 ? "warning" : "success" },
        ]}
      >
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* Category cards */}
          <div className="flex flex-col gap-3 lg:col-span-2">
            {resourceAllocations.map((resource, i) => {
              const Icon = categoryIcons[resource.category] ?? Boxes;
              const pct = Math.round((resource.deployed / resource.total) * 100);
              return (
                <GlassPanel key={i} interactive className="p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="rounded-xl bg-accent-50 p-2.5 dark:bg-accent-900/30">
                        <Icon className="h-4.5 w-4.5 text-accent-600 dark:text-accent-400" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-ink dark:text-ink-inverse">{resource.category}</p>
                        <p className="text-xs text-ink-muted">
                          {resource.deployed} deployed · {resource.available} available · {resource.total} total
                        </p>
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className={`text-lg font-semibold tabular-nums ${pct >= 90 ? "text-critical-600" : pct >= 75 ? "text-warning-600" : "text-success-600"}`}>
                        {pct}%
                      </p>
                      <p className="text-xs text-ink-muted">utilized</p>
                    </div>
                  </div>
                  <ProgressBar value={pct} colorThresholds className="mt-3" />
                </GlassPanel>
              );
            })}
          </div>

          {/* Charts column */}
          <div className="flex flex-col gap-5">
            {/* Overall utilization ring */}
            <GlassPanel className="p-5">
              <p className="text-sm font-semibold text-ink dark:text-ink-inverse">Overall utilization</p>
              <div className="mt-3 h-52">
                <UtilizationRing value={overallUtil} />
              </div>
              <div className="text-center">
                <p className={`text-3xl font-semibold tabular-nums ${overallUtil >= 85 ? "text-critical-600" : overallUtil >= 70 ? "text-warning-600" : "text-success-600"}`}>
                  {overallUtil}%
                </p>
                <p className="text-xs text-ink-muted">of all resources deployed</p>
              </div>
            </GlassPanel>

            {/* Deployed vs available bar chart */}
            <GlassPanel className="p-5">
              <p className="text-sm font-semibold text-ink dark:text-ink-inverse">Deployed vs available</p>
              <div className="mt-3 h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={utilizationData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }} barGap={2}>
                    <CartesianGrid strokeDasharray="3 6" vertical={false} stroke={gridStroke} />
                    <XAxis dataKey="category" hide />
                    <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: tickColor, fontWeight: 500 }} />
                    <Tooltip content={<ChartTooltip />} cursor={{ fill: isDark ? "rgba(255,255,255,0.04)" : "rgba(37,99,235,0.05)" }} />
                    <Bar dataKey="deployed" fill={deployedFill} radius={[4, 4, 0, 0]} barSize={14} />
                    <Bar dataKey="available" fill={availableFill} radius={[4, 4, 0, 0]} barSize={14} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-1 flex items-center justify-center gap-4 text-xs text-ink-muted">
                <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-[#2563EB] dark:bg-[#3B82F6]" /> Deployed</span>
                <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-[#10B981] dark:bg-[#34D399]" /> Available</span>
              </div>
            </GlassPanel>
          </div>
        </div>
      </SectionShell>
    </>
  );
}
