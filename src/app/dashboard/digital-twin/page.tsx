"use client";

import dynamic from "next/dynamic";
import { useRef, useState, useEffect } from "react";
import {
  Globe2,
  Waves,
  Users,
  LifeBuoy,
  Play,
  Pause,
  RotateCcw,
  CloudRain,
  ShieldAlert,
  Building2,
  Activity,
  Zap,
} from "lucide-react";
import { motion } from "framer-motion";
import { GlassPanel } from "@/components/ui/glass-panel";
import { SectionShell } from "@/components/ui/section-shell";
import { ProgressBar } from "@/components/ui/progress";
import { Topbar } from "@/components/layout/topbar";

const DigitalTwinCanvas = dynamic(
  () => import("@/components/digital-twin/digital-twin-canvas").then((m) => m.DigitalTwinCanvas),
  {
    ssr: false,
    loading: () => <div className="absolute inset-0 skeleton opacity-20 rounded-2xl" />,
  }
);

const SIMULATION_STEPS = [
  { label: "T+0h", description: "Embankment breach detected — Sone river, Koilwar breach point", floodLevel: 0.08, rainfall: 42, stageMeters: 51.2 },
  { label: "T+2h", description: "Flood front advancing — low-lying agricultural & residential wards inundating", floodLevel: 0.26, rainfall: 65, stageMeters: 51.8 },
  { label: "T+4h", description: "Water levels rising rapidly — 18,400 residents in direct hazard corridor", floodLevel: 0.48, rainfall: 88, stageMeters: 52.4 },
  { label: "T+6h", description: "Peak inundation — Koilwar Bridge deck closed. NDRF boat units active", floodLevel: 0.72, rainfall: 94, stageMeters: 53.1 },
  { label: "T+9h", description: "Monsoon cloudburst easing — water level stabilizing near peak", floodLevel: 0.81, rainfall: 52, stageMeters: 53.4 },
  { label: "T+12h", description: "Embankment sandbagging underway — gradual drainage recession beginning", floodLevel: 0.65, rainfall: 24, stageMeters: 52.9 },
  { label: "T+18h", description: "Significant water recession — secondary recovery & medical teams entering Wards", floodLevel: 0.38, rainfall: 8, stageMeters: 52.1 },
  { label: "T+24h", description: "Near-normal river gauge — relief ration distribution & damage assessment", floodLevel: 0.14, rainfall: 2, stageMeters: 51.5 },
];

const SECTOR_RISKS = [
  { sector: "Koilwar Ward #4 (Low-lying)", status: "INUNDATED", depth: "1.8m", risk: "CRITICAL", population: "6,800" },
  { sector: "AIIMS Regional Trauma Corridor", status: "PROTECTED", depth: "0.4m", risk: "WARNING", population: "1,200" },
  { sector: "Sadar Sector Market", status: "PARTIAL FLOOD", depth: "0.9m", risk: "HIGH", population: "4,500" },
  { sector: "Danapur Sub-station", status: "SAFE", depth: "0.1m", risk: "NORMAL", population: "2,100" },
];

export default function DigitalTwinPage() {
  const [stepIndex, setStepIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [showResources, setShowResources] = useState(true);
  const [showPopulation, setShowPopulation] = useState(true);
  const [showInfrastructure, setShowInfrastructure] = useState(true);
  const [showRain, setShowRain] = useState(true);
  const [showEmbankments, setShowEmbankments] = useState(true);

  const step = SIMULATION_STEPS[stepIndex];

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Clean up interval on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const togglePlay = () => {
    if (playing) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      intervalRef.current = null;
      setPlaying(false);
      return;
    }
    setPlaying(true);
    let i = stepIndex >= SIMULATION_STEPS.length - 1 ? 0 : stepIndex;
    setStepIndex(i);

    intervalRef.current = setInterval(() => {
      i++;
      if (i >= SIMULATION_STEPS.length) {
        if (intervalRef.current) clearInterval(intervalRef.current);
        intervalRef.current = null;
        setPlaying(false);
        return;
      }
      setStepIndex(i);
    }, 1600);
  };

  const reset = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = null;
    setPlaying(false);
    setStepIndex(0);
  };

  return (
    <>
      <Topbar title="Digital twin" subtitle="3D flood spread simulation · Sone basin, Bhojpur sector" />
      <SectionShell
        icon={Globe2}
        iconColor="bg-success-700"
        title="Digital twin"
        subtitle="Real-time 3D simulation of flood spread, resource movement, and population impact"
        stats={[
          { label: "Simulation step", value: step.label, color: "accent" },
          { label: "Flood coverage", value: `${Math.round(step.floodLevel * 100)}%`, color: step.floodLevel >= 0.7 ? "critical" : step.floodLevel >= 0.4 ? "warning" : "success" },
          { label: "River Stage", value: `${step.stageMeters}m`, color: step.stageMeters >= 53.0 ? "critical" : "default" },
          { label: "Rain Rate", value: `${step.rainfall} mm/h`, color: "accent" },
        ]}
      >
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-4">
          {/* 3D Viewport */}
          <GlassPanel className="relative overflow-hidden lg:col-span-3 p-0" style={{ height: "540px" }}>
            <DigitalTwinCanvas
              floodLevel={step.floodLevel}
              showResources={showResources}
              showPopulation={showPopulation}
              showInfrastructure={showInfrastructure}
              showRain={showRain}
              showEmbankments={showEmbankments}
            />

            {/* Viewport Overlay */}
            <div className="pointer-events-none absolute inset-0 p-4 flex flex-col justify-between">
              {/* Top Controls Overlay */}
              <div className="flex items-center justify-between">
                <div className="pointer-events-auto inline-flex items-center gap-2 rounded-xl border border-white/20 bg-slate-900/80 px-3.5 py-1.5 backdrop-blur-md shadow-lg text-white">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-xs font-semibold">Live 3D Digital Twin · {step.label}</span>
                </div>

                <div className="pointer-events-auto hidden sm:inline-flex items-center gap-2 rounded-xl border border-white/10 bg-slate-900/70 px-3.5 py-1.5 text-xs font-medium text-slate-300 backdrop-blur-md">
                  <span>🖱️ Click & Drag to rotate 360° · Scroll to zoom</span>
                </div>
              </div>

              {/* Bottom Step Scenario Description & Timeline Bar */}
              <div className="absolute bottom-4 left-4 right-4">
                <div className="pointer-events-auto rounded-2xl border border-white/20 bg-slate-900/85 p-4 backdrop-blur-md shadow-2xl text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-accent-400">Current Simulation Scenario</p>
                      <p className="mt-0.5 text-xs sm:text-sm font-semibold text-white">{step.description}</p>
                    </div>
                    <div className="hidden sm:block text-right">
                      <p className="text-[10px] text-slate-400">River Stage Height</p>
                      <p className="text-sm font-extrabold text-amber-400">{step.stageMeters} meters</p>
                    </div>
                  </div>

                  {/* Timeline Step Bar */}
                  <div className="mt-3 flex items-center gap-1.5">
                    {SIMULATION_STEPS.map((s, i) => (
                      <button
                        key={i}
                        onClick={() => setStepIndex(i)}
                        className={`group relative h-2 flex-1 rounded-full transition-all ${
                          i === stepIndex
                            ? "bg-accent-500 ring-2 ring-accent-400/50"
                            : i < stepIndex
                            ? "bg-accent-700"
                            : "bg-white/15 hover:bg-white/30"
                        }`}
                        title={`${s.label}: ${s.description}`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </GlassPanel>

          {/* Controls & Layer Toggle Sidebar */}
          <div className="flex flex-col gap-4 lg:col-span-1">
            {/* Playback Controls */}
            <GlassPanel className="p-4">
              <p className="text-sm font-semibold text-ink dark:text-white">Simulation Controls</p>
              <div className="mt-3 flex items-center gap-2">
                <button
                  onClick={togglePlay}
                  className="flex h-9 flex-1 items-center justify-center gap-2 rounded-xl bg-accent-600 text-xs font-semibold text-white transition-transform hover:scale-[1.02] active:scale-[0.98] shadow-glow-accent"
                >
                  {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  {playing ? "Pause Simulation" : "Play Timeline"}
                </button>
                <button
                  onClick={reset}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-ink/10 text-ink-muted transition-colors hover:bg-ink/5 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5"
                  title="Reset to T+0h"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>

              {/* Step Timeline Selection Buttons */}
              <div className="mt-3 flex flex-col gap-1 max-h-48 overflow-y-auto thin-scrollbar pr-1">
                {SIMULATION_STEPS.map((s, i) => (
                  <button
                    key={i}
                    onClick={() => setStepIndex(i)}
                    className={`flex items-center justify-between rounded-xl px-2.5 py-1.5 text-left text-xs transition-colors ${
                      i === stepIndex
                        ? "bg-accent-500/20 text-accent-700 dark:text-accent-300 font-bold border border-accent-500/30"
                        : "text-ink-muted hover:bg-ink/5 dark:text-slate-400 dark:hover:bg-white/5"
                    }`}
                  >
                    <span className="font-semibold">{s.label}</span>
                    <span
                      className={`font-extrabold ${
                        s.floodLevel >= 0.7 ? "text-critical-600 dark:text-critical-400" : s.floodLevel >= 0.4 ? "text-warning-600 dark:text-warning-400" : "text-success-600 dark:text-success-400"
                      }`}
                    >
                      {Math.round(s.floodLevel * 100)}% flood
                    </span>
                  </button>
                ))}
              </div>
            </GlassPanel>

            {/* 3D Layers Toggle */}
            <GlassPanel className="p-4">
              <p className="text-sm font-semibold text-ink dark:text-white">3D Data Layers</p>
              <div className="mt-3 space-y-2 text-xs">
                {[
                  { label: "Population Density", state: showPopulation, setState: setShowPopulation, color: "bg-warning-500", icon: Users },
                  { label: "NDRF Rescue Fleets", state: showResources, setState: setShowResources, color: "bg-critical-500", icon: LifeBuoy },
                  { label: "Bridge & Infrastructure", state: showInfrastructure, setState: setShowInfrastructure, color: "bg-accent-500", icon: Building2 },
                  { label: "Monsoon Rain Particles", state: showRain, setState: setShowRain, color: "bg-sky-400", icon: CloudRain },
                  { label: "River Embankment Dikes", state: showEmbankments, setState: setShowEmbankments, color: "bg-slate-400", icon: ShieldAlert },
                ].map(({ label, state, setState, color, icon: Icon }) => (
                  <button
                    key={label}
                    onClick={() => setState((v) => !v)}
                    className="flex w-full items-center justify-between rounded-xl p-1.5 hover:bg-ink/5 dark:hover:bg-white/5 transition-colors"
                  >
                    <span className="flex items-center gap-2 text-ink dark:text-slate-200 font-medium">
                      <Icon className="h-3.5 w-3.5 text-accent-600 dark:text-accent-400" />
                      <span>{label}</span>
                    </span>
                    <span
                      className={`relative inline-flex h-4 w-7 items-center rounded-full transition-colors ${
                        state ? "bg-accent-600" : "bg-ink/15 dark:bg-white/15"
                      }`}
                    >
                      <span
                        className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                          state ? "translate-x-3.5" : "translate-x-0.5"
                        }`}
                      />
                    </span>
                  </button>
                ))}
              </div>
            </GlassPanel>

            {/* Flood Metrics Progress */}
            <GlassPanel className="p-4">
              <p className="text-sm font-semibold text-ink dark:text-white">Hydro-Metrics</p>
              <div className="mt-3 flex flex-col gap-3">
                {[
                  { label: "Inundation Index", value: step.floodLevel, icon: Waves },
                  { label: "Population Risk", value: step.floodLevel * 0.9, icon: Users },
                  { label: "Resource Coverage", value: Math.max(0.2, 1 - step.floodLevel * 0.4), icon: LifeBuoy },
                ].map(({ label, value, icon: Icon }) => (
                  <div key={label}>
                    <div className="flex items-center justify-between text-xs text-ink-muted mb-1 dark:text-slate-400">
                      <span className="flex items-center gap-1.5 font-medium">
                        <Icon className="h-3 w-3 text-accent-600 dark:text-accent-400" />
                        {label}
                      </span>
                      <span className="font-bold text-ink dark:text-white">{Math.round(value * 100)}%</span>
                    </div>
                    <ProgressBar value={value * 100} colorThresholds />
                  </div>
                ))}
              </div>
            </GlassPanel>
          </div>
        </div>

        {/* Detailed Wards & Sector Risk Matrix */}
        <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* Sector Risk Matrix Table */}
          <GlassPanel className="p-5 lg:col-span-2">
            <div className="flex items-center justify-between mb-4 border-b border-ink/5 dark:border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-critical-500" />
                <h3 className="text-sm font-bold text-ink dark:text-white">Sector Inundation Matrix</h3>
              </div>
              <span className="rounded-full bg-critical-500/10 px-2.5 py-0.5 text-[10px] font-bold text-critical-600 dark:text-critical-400">
                LIVE IMPACT SCAN
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-ink/10 dark:border-white/10 text-ink-muted dark:text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
                    <th className="pb-2.5">Sector / Ward</th>
                    <th className="pb-2.5">Status</th>
                    <th className="pb-2.5">Water Depth</th>
                    <th className="pb-2.5">Population at Risk</th>
                    <th className="pb-2.5">Risk Level</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/5 dark:divide-white/5">
                  {SECTOR_RISKS.map((item, idx) => (
                    <tr key={idx} className="hover:bg-ink/[0.02] dark:hover:bg-white/[0.02] transition-colors">
                      <td className="py-3 font-semibold text-ink dark:text-white">{item.sector}</td>
                      <td className="py-3">
                        <span className="rounded-md bg-ink/5 dark:bg-white/10 px-2 py-0.5 font-bold text-[10px] text-ink dark:text-slate-200">
                          {item.status}
                        </span>
                      </td>
                      <td className="py-3 font-bold text-accent-700 dark:text-accent-400">{item.depth}</td>
                      <td className="py-3 text-ink-muted dark:text-slate-300">{item.population}</td>
                      <td className="py-3">
                        <span
                          className={`rounded-full px-2 py-0.5 font-extrabold text-[10px] ${
                            item.risk === "CRITICAL"
                              ? "bg-critical-500/20 text-critical-700 dark:text-critical-300"
                              : item.risk === "HIGH"
                              ? "bg-warning-500/20 text-warning-700 dark:text-warning-300"
                              : "bg-success-500/20 text-success-700 dark:text-success-300"
                          }`}
                        >
                          {item.risk}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </GlassPanel>

          {/* Quick Command SOP Dispatches */}
          <GlassPanel className="p-5 lg:col-span-1 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-3 border-b border-ink/5 dark:border-white/10 pb-3">
                <Zap className="h-4 w-4 text-amber-500" />
                <h3 className="text-sm font-bold text-ink dark:text-white">Emergency SOP Dispatches</h3>
              </div>

              <div className="space-y-2.5">
                <button className="w-full text-left rounded-xl border border-critical-500/30 bg-critical-500/10 p-3 hover:bg-critical-500/20 transition-all">
                  <p className="text-xs font-bold text-critical-700 dark:text-critical-300">Issue Level-3 Evacuation SOP</p>
                  <p className="mt-0.5 text-[11px] text-critical-600/80 dark:text-critical-300/70">Dispatch 4 motorboats to Koilwar Ward #4 breach zone.</p>
                </button>

                <button className="w-full text-left rounded-xl border border-warning-500/30 bg-warning-500/10 p-3 hover:bg-warning-500/20 transition-all">
                  <p className="text-xs font-bold text-warning-700 dark:text-warning-300">Close Koilwar Highway Bridge</p>
                  <p className="mt-0.5 text-[11px] text-warning-600/80 dark:text-warning-300/70">Reroute heavy traffic to South Highway Bypass.</p>
                </button>

                <button className="w-full text-left rounded-xl border border-accent-500/30 bg-accent-500/10 p-3 hover:bg-accent-500/20 transition-all">
                  <p className="text-xs font-bold text-accent-700 dark:text-accent-300">Pre-position Mobile Medical ICU</p>
                  <p className="mt-0.5 text-[11px] text-accent-600/80 dark:text-accent-300/70">Deploy Trauma Unit at Sadar Hospital Muzaffarpur.</p>
                </button>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-ink/5 dark:border-white/10 flex items-center justify-between text-[11px] text-ink-muted dark:text-slate-400">
              <span>Telemetry Rate: 100 Hz</span>
              <span className="font-semibold text-emerald-500">Live Grid Sync</span>
            </div>
          </GlassPanel>
        </div>
      </SectionShell>
    </>
  );
}
