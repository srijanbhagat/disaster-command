"use client";

import { useState, useEffect } from "react";
import { CloudRain, TrendingUp, Wind, Droplets, ThermometerSun } from "lucide-react";
import {
  AreaChart, Area, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine,
} from "recharts";
import { GlassPanel } from "@/components/ui/glass-panel";
import { SectionShell } from "@/components/ui/section-shell";
import { ProgressBar } from "@/components/ui/progress";
import { Topbar } from "@/components/layout/topbar";
import { forecastSeries } from "@/lib/mock-data";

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

const districtRisks = [
  { district: "Bhojpur", risk: 91, trend: "up", rainfall: 31, rivers: ["Sone"] },
  { district: "Patna", risk: 84, trend: "up", rainfall: 28, rivers: ["Ganga"] },
  { district: "Saran", risk: 67, trend: "flat", rainfall: 19, rivers: ["Ganga", "Ghaghra"] },
  { district: "Muzaffarpur", risk: 58, trend: "down", rainfall: 14, rivers: ["Bagmati"] },
  { district: "Vaishali", risk: 52, trend: "flat", rainfall: 11, rivers: ["Gandak"] },
  { district: "Kaimur", risk: 41, trend: "down", rainfall: 8, rivers: ["Karmanasa"] },
  { district: "Gaya", risk: 18, trend: "down", rainfall: 3, rivers: ["Falgu"] },
];

const weatherCards = [
  { label: "Peak rainfall", value: "31 mm/hr", sub: "Expected at 12:00", icon: Droplets, color: "text-accent-600", bg: "bg-accent-50 dark:bg-accent-900/30" },
  { label: "Max wind speed", value: "25 km/h", sub: "SW direction", icon: Wind, color: "text-ink-muted", bg: "bg-ink/[0.04] dark:bg-white/[0.04]" },
  { label: "Peak flood risk", value: "91%", sub: "Bhojpur district", icon: TrendingUp, color: "text-critical-600", bg: "bg-critical-50 dark:bg-critical-900/30" },
  { label: "Heat index", value: "Normal", sub: "Post-rainfall cool", icon: ThermometerSun, color: "text-success-600", bg: "bg-success-50 dark:bg-success-900/30" },
];

interface TooltipPayload {
  payload: { timestamp: string; floodRisk: number; rainfallMm: number; windSpeedKph: number };
  active?: boolean;
}

function CustomTooltip({ active, payload }: { active?: boolean; payload?: TooltipPayload[] }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="glass-panel-strong rounded-xl px-3 py-2 text-xs">
      <p className="font-semibold text-ink dark:text-ink-inverse">{d.timestamp}</p>
      <p className="mt-1 text-critical-600">Risk: <span className="font-medium">{d.floodRisk}%</span></p>
      <p className="text-accent-600">Rainfall: <span className="font-medium">{d.rainfallMm} mm</span></p>
      <p className="text-ink-muted">Wind: <span className="font-medium text-ink dark:text-ink-inverse">{d.windSpeedKph} km/h</span></p>
    </div>
  );
}

export default function ForecastPage() {
  const isDark = useDarkMode();
  const gridStroke = isDark ? "rgba(255,255,255,0.18)" : "rgba(15,23,42,0.15)";
  const tickColor = isDark ? "#CBD5E1" : "#475569";

  const peakRisk = Math.max(...forecastSeries.map((f) => f.floodRisk));
  const activeDistricts = districtRisks.filter((d) => d.risk >= 60).length;

  return (
    <>
      <Topbar title="Disaster forecasting" subtitle="24-hour risk projections · Sone & Ganga basin system" />
      <SectionShell
        icon={CloudRain}
        iconColor="bg-accent-700"
        title="Forecasting"
        subtitle="AI-driven risk index · Updated every 15 minutes from CWC feeds"
        stats={[
          { label: "Peak flood risk", value: `${peakRisk}%`, color: "critical" },
          { label: "High-risk districts", value: activeDistricts, color: "warning" },
          { label: "Forecast horizon", value: "24 h", color: "accent" },
        ]}
      >
        {/* Weather summary cards */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {weatherCards.map((card) => (
            <GlassPanel key={card.label} interactive className="p-4">
              <div className={`mb-3 inline-flex rounded-xl p-2 ${card.bg}`}>
                <card.icon className={`h-4 w-4 ${card.color}`} />
              </div>
              <p className="text-xl font-semibold tracking-tight text-ink dark:text-ink-inverse">{card.value}</p>
              <p className="mt-0.5 text-xs font-medium text-ink dark:text-ink-inverse">{card.label}</p>
              <p className="text-[11px] text-ink-muted">{card.sub}</p>
            </GlassPanel>
          ))}
        </div>

        {/* Charts row */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
          {/* Flood risk area chart - wide */}
          <GlassPanel className="p-5 lg:col-span-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-ink dark:text-ink-inverse">Flood risk index — 24h</p>
                <p className="text-xs text-ink-muted">Composite risk score for active basin system</p>
              </div>
              <div className="rounded-lg bg-critical-50 px-2.5 py-1 text-xs font-medium text-critical-700 dark:bg-critical-900/30 dark:text-critical-400">
                Peak 91% at 18:00
              </div>
            </div>
            <div className="mt-4 h-56">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={forecastSeries} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="riskGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#EF4444" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="#EF4444" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 6" vertical={false} stroke={gridStroke} />
                  <XAxis dataKey="timestamp" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: tickColor, fontWeight: 500 }} />
                  <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: tickColor, fontWeight: 500 }} domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
                  <ReferenceLine y={80} stroke="#EF4444" strokeDasharray="4 4" strokeOpacity={0.6} label={{ value: "Critical", position: "right", fontSize: 10, fill: "#EF4444" }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="floodRisk" stroke="#EF4444" strokeWidth={2} fill="url(#riskGrad)" dot={false} activeDot={{ r: 4, fill: "#EF4444", strokeWidth: 0 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </GlassPanel>

          {/* Rainfall line chart */}
          <GlassPanel className="p-5 lg:col-span-2">
            <p className="text-sm font-semibold text-ink dark:text-ink-inverse">Rainfall intensity</p>
            <p className="text-xs text-ink-muted">mm/hr across monitoring period</p>
            <div className="mt-4 h-56">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={forecastSeries} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="rainGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#2563EB" stopOpacity={0.2} />
                      <stop offset="100%" stopColor="#2563EB" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 6" vertical={false} stroke={gridStroke} />
                  <XAxis dataKey="timestamp" tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: tickColor, fontWeight: 500 }} />
                  <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: tickColor, fontWeight: 500 }} tickFormatter={(v) => `${v}mm`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Line type="monotone" dataKey="rainfallMm" stroke="#2563EB" strokeWidth={2} dot={false} activeDot={{ r: 4, fill: "#2563EB", strokeWidth: 0 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </GlassPanel>
        </div>

        {/* District risk table */}
        <GlassPanel className="p-5">
          <p className="text-sm font-semibold text-ink dark:text-ink-inverse">District-level risk index</p>
          <p className="mt-0.5 text-xs text-ink-muted">Ordered by current flood risk score</p>
          <div className="mt-4 flex flex-col gap-3">
            {districtRisks.map((d) => {
              const riskColor =
                d.risk >= 85
                  ? { text: "text-critical-600 dark:text-critical-400", hex: "#EF4444" }
                  : d.risk >= 65
                  ? { text: "text-warning-600 dark:text-warning-400", hex: "#F59E0B" }
                  : d.risk >= 40
                  ? { text: "text-accent-600 dark:text-blue-400", hex: "#2563EB" }
                  : { text: "text-success-600 dark:text-emerald-400", hex: "#10B981" };

              return (
                <div key={d.district} className="grid grid-cols-[1fr_80px_1fr_60px] items-center gap-4">
                  <div>
                    <p className="text-sm font-medium text-ink dark:text-ink-inverse">{d.district}</p>
                    <p className="text-xs text-ink-muted">{d.rivers.join(", ")}</p>
                  </div>
                  <p className={`text-right text-sm font-semibold tabular-nums ${riskColor.text}`}>{d.risk}%</p>
                  <ProgressBar value={d.risk} customColor={riskColor.hex} />
                  <div className="flex items-center gap-1 text-xs text-ink-muted justify-end">
                    <Droplets className="h-3 w-3" />
                    {d.rainfall} mm
                  </div>
                </div>
              );
            })}
          </div>
        </GlassPanel>
      </SectionShell>
    </>
  );
}
