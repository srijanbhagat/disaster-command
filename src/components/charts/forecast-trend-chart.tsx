"use client";

import { useState, useEffect } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { GlassPanel } from "@/components/ui/glass-panel";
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

interface TooltipPayloadItem {
  value: number;
  payload: { timestamp: string; floodRisk: number; rainfallMm: number };
}

function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: TooltipPayloadItem[]; label?: string }) {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload;

  return (
    <div className="glass-panel-strong rounded-xl px-3 py-2 text-xs">
      <p className="font-semibold text-ink dark:text-ink-inverse">{label}</p>
      <div className="mt-1.5 space-y-1">
        <p className="flex items-center justify-between gap-4 text-critical-600 dark:text-critical-400">
          <span>Flood risk index</span>
          <span className="font-medium">{point.floodRisk}%</span>
        </p>
        <p className="flex items-center justify-between gap-4 text-accent-600 dark:text-accent-400">
          <span>Rainfall</span>
          <span className="font-medium">{point.rainfallMm} mm</span>
        </p>
      </div>
    </div>
  );
}

/**
 * 24-hour flood risk forecast with a soft gradient area fill.
 */
export function ForecastTrendChart() {
  const isDark = useDarkMode();
  const gridStroke = isDark ? "rgba(255,255,255,0.18)" : "rgba(15,23,42,0.15)";
  const tickColor = isDark ? "#CBD5E1" : "#475569";
  const nowIndex = 8; // index of "24:00" — the boundary between observed and forecast

  return (
    <GlassPanel className="p-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-ink dark:text-ink-inverse">
            Flood risk forecast
          </h2>
          <p className="text-xs text-ink-muted">Sone & Ganga basin · next 24 hours</p>
        </div>
        <div className="rounded-lg bg-critical-50 px-2.5 py-1 text-xs font-medium text-critical-700 dark:bg-critical-900/30 dark:text-critical-400">
          Peak 91% at 18:00
        </div>
      </div>

      <div className="mt-4 h-72">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={forecastSeries} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
            <defs>
              <linearGradient id="riskGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#EF4444" stopOpacity={0.28} />
                <stop offset="100%" stopColor="#EF4444" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 6" vertical={false} stroke={gridStroke} />
            <XAxis
              dataKey="timestamp"
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 11, fill: tickColor, fontWeight: 500 }}
              tickMargin={8}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 11, fill: tickColor, fontWeight: 500 }}
              domain={[0, 100]}
              ticks={[0, 25, 50, 75, 100]}
              tickFormatter={(v) => `${v}%`}
            />
            <Tooltip content={<ChartTooltip />} />
            <Area
              type="monotone"
              dataKey="floodRisk"
              stroke="#EF4444"
              strokeWidth={2}
              fill="url(#riskGradient)"
              dot={false}
              activeDot={{ r: 4, fill: "#EF4444", strokeWidth: 0 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-2 flex items-center justify-between text-[11px] text-ink-muted">
        <span>Observed</span>
        <span className="flex-1 border-t border-dashed border-ink/10 mx-2 dark:border-white/10" />
        <span>Forecast (from {forecastSeries[nowIndex].timestamp})</span>
      </div>
    </GlassPanel>
  );
}
