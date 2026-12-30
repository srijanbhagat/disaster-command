"use client";

import { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { GlassPanel } from "@/components/ui/glass-panel";
import { resourceAllocations } from "@/lib/mock-data";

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
  dataKey: string;
  payload: { category: string; total: number };
}

/** Custom tooltip styled to match the glass design language. */
function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: TooltipPayloadItem[]; label?: string }) {
  if (!active || !payload?.length) return null;

  const deployed = payload.find((p) => p.dataKey === "deployed")?.value ?? 0;
  const available = payload.find((p) => p.dataKey === "available")?.value ?? 0;
  const total = payload[0]?.payload.total ?? deployed + available;

  return (
    <div className="glass-panel-strong rounded-xl px-3 py-2 text-xs">
      <p className="font-semibold text-ink dark:text-ink-inverse">{label}</p>
      <div className="mt-1.5 space-y-1">
        <p className="flex items-center justify-between gap-4 text-accent-600 dark:text-blue-400">
          <span>Deployed</span>
          <span className="font-semibold">{deployed}</span>
        </p>
        <p className="flex items-center justify-between gap-4 text-emerald-600 dark:text-emerald-400">
          <span>Available</span>
          <span className="font-semibold">{available}</span>
        </p>
        <p className="flex items-center justify-between gap-4 border-t border-ink/10 pt-1 text-ink dark:border-white/10 dark:text-ink-inverse">
          <span>Total</span>
          <span className="font-medium">{total}</span>
        </p>
      </div>
    </div>
  );
}

/**
 * Stacked horizontal-style bar chart showing deployed vs. available
 * resources per category.
 */
export function ResourceAllocationChart() {
  const isDark = useDarkMode();
  const deployedFill = isDark ? "#3B82F6" : "#2563EB";
  const availableFill = isDark ? "#34D399" : "#10B981";

  return (
    <GlassPanel className="p-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-ink dark:text-ink-inverse">
            Resource allocation
          </h2>
          <p className="text-xs text-ink-muted">Deployed vs. available, by category</p>
        </div>
        <div className="flex items-center gap-3 text-xs text-ink-muted">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#2563EB] dark:bg-[#3B82F6]" />
            Deployed
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#10B981] dark:bg-[#34D399]" />
            Available
          </span>
        </div>
      </div>

      <div className="mt-4 h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={resourceAllocations}
            layout="vertical"
            margin={{ top: 0, right: 16, left: 0, bottom: 0 }}
            barCategoryGap={14}
          >
            <CartesianGrid horizontal={false} stroke={isDark ? "rgba(255,255,255,0.06)" : "rgba(15,23,42,0.06)"} />
            <XAxis type="number" hide />
            <YAxis
              type="category"
              dataKey="category"
              width={170}
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 12, fill: "#94A3B8" }}
            />
            <Tooltip content={<ChartTooltip />} cursor={{ fill: isDark ? "rgba(255,255,255,0.04)" : "rgba(37, 99, 235, 0.06)" }} />
            <Bar dataKey="deployed" stackId="a" fill={deployedFill} radius={[6, 0, 0, 6]} barSize={16} />
            <Bar dataKey="available" stackId="a" fill={availableFill} radius={[0, 6, 6, 0]} barSize={16} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </GlassPanel>
  );
}
