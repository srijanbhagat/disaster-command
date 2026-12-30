"use client";

import { Activity, Tent, Users, LifeBuoy, AlertTriangle, ShieldCheck } from "lucide-react";
import { Topbar } from "@/components/layout/topbar";
import { MetricCard } from "@/components/ui/metric-card";
import { IncidentFeed } from "@/components/dashboard/incident-feed";
import { ResourceAllocationChart } from "@/components/charts/resource-allocation-chart";
import { ForecastTrendChart } from "@/components/charts/forecast-trend-chart";
import { ResponseTimeline } from "@/components/dashboard/response-timeline";
import { AiAssistantPanel } from "@/components/assistant/ai-assistant-panel";
import { kpiMetrics } from "@/lib/mock-data";

const kpiIcons: Record<string, typeof Activity> = {
  "kpi-active": AlertTriangle,
  "kpi-monitoring": Activity,
  "kpi-affected": Users,
  "kpi-rescue": LifeBuoy,
  "kpi-shelters": Tent,
  "kpi-protected": ShieldCheck,
};

/**
 * Command center overview — the primary landing view for operators.
 * Lays out KPI metrics, the live incident feed, forecasting and
 * resource charts, the response timeline, and the AI assistant in a
 * single calm, scannable layout.
 */
export default function DashboardOverviewPage() {
  return (
    <>
      <Topbar
        title="Command center"
        subtitle="Bihar State Disaster Management Authority · Monsoon flood response"
      />

      <div className="flex-1 space-y-6 p-4 sm:p-6 lg:p-8">
        {/* KPI row */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {kpiMetrics.map((kpi) => (
            <MetricCard
              key={kpi.id}
              label={kpi.label}
              value={kpi.value}
              delta={kpi.delta}
              trend={kpi.trend}
              icon={kpiIcons[kpi.id]}
              className="p-4"
            />
          ))}
        </div>

        {/* Main grid: incidents + assistant */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <IncidentFeed />
          </div>
          <div className="lg:col-span-1">
            <AiAssistantPanel />
          </div>
        </div>

        {/* Charts row */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <ForecastTrendChart />
          <ResourceAllocationChart />
        </div>

        {/* Timeline */}
        <ResponseTimeline />
      </div>
    </>
  );
}
