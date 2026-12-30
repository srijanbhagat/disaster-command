"use client";

import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { AlertTriangle, LifeBuoy, ShieldCheck, TrendingUp, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AnimatedCounter } from "@/components/ui/animated-counter";
import { GlassPanel } from "@/components/ui/glass-panel";
import { globalMetrics } from "@/lib/mock-data";

// The 3D Earth relies on browser-only APIs (WebGL canvas), so it's loaded
// client-side only, with a soft skeleton in place of a loading spinner.
const Earth3D = dynamic(() => import("./earth-3d").then((m) => m.Earth3D), {
  ssr: false,
  loading: () => <div className="absolute inset-0 skeleton rounded-full opacity-20" />,
});

const overlayCards = [
  {
    label: "Active emergencies",
    value: globalMetrics.activeEmergencies,
    icon: AlertTriangle,
    position: "left-[4%] top-[18%]",
    delay: 0,
  },
  {
    label: "Rescue teams deployed",
    value: globalMetrics.rescueTeams,
    icon: LifeBuoy,
    position: "right-[3%] top-[28%]",
    delay: 0.15,
  },
  {
    label: "Citizens protected",
    value: globalMetrics.citizensProtected,
    icon: ShieldCheck,
    position: "left-[8%] bottom-[16%]",
    delay: 0.3,
  },
  {
    label: "Forecasts issued today",
    value: globalMetrics.forecastsToday,
    icon: TrendingUp,
    position: "right-[6%] bottom-[22%]",
    delay: 0.45,
  },
];

/**
 * Landing page hero: full-bleed 3D Earth with floating glass metric
 * cards overlaid at the corners, plus the primary headline and call
 * to action. The Earth sits behind everything at reduced opacity on
 * small screens to preserve legibility.
 */
export function Hero() {
  return (
    <section className="relative flex min-h-screen items-center justify-center overflow-hidden">
      <div className="absolute inset-0 opacity-60 md:opacity-100">
        <Earth3D />
      </div>

      {/* Soft top/bottom fade so the globe recedes into the page background */}
      <div className="absolute inset-0 bg-gradient-to-b from-canvas via-transparent to-canvas dark:from-canvas-dark dark:via-transparent dark:to-canvas-dark" />

      <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-ink/10 bg-canvas-elevated/60 px-4 py-1.5 text-xs font-medium text-ink-muted backdrop-blur-glass dark:border-white/10"
        >
          <span className="status-dot bg-success-500 text-success-500" />
          Live global disaster monitoring
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="text-display-md text-ink dark:text-ink-inverse sm:text-display-lg md:text-display-xl"
        >
          Calm during crisis.
          <br />
          <span className="text-accent-600">Clarity</span> in command.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="mt-5 max-w-xl text-base text-ink-muted sm:text-lg"
        >
          Sahyog unifies live incident data, forecasting, resource allocation,
          and AI-assisted recommendations into a single command intelligence
          platform — built for the moments that matter most.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="mt-8 flex flex-col gap-3 sm:flex-row"
        >
          <Button variant="primary" size="lg" asChild>
            <a href="/dashboard">
              Enter command center
              <ArrowRight className="h-4 w-4" />
            </a>
          </Button>
          <Button variant="glass" size="lg" asChild>
            <a href="#platform">Explore the platform</a>
          </Button>
        </motion.div>
      </div>

      {/* Floating glass overlay cards */}
      {overlayCards.map((card) => (
        <motion.div
          key={card.label}
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.4 + card.delay, ease: [0.16, 1, 0.3, 1] }}
          className={`absolute z-10 hidden ${card.position} animate-float-slower lg:block`}
          style={{ animationDelay: `${card.delay}s` }}
        >
          <GlassPanel strong interactive className="w-48 p-4">
            <div className="flex items-center gap-2">
              <div className="rounded-lg bg-accent-50 p-1.5 dark:bg-accent-900/30">
                <card.icon className="h-3.5 w-3.5 text-accent-600 dark:text-accent-400" />
              </div>
              <p className="text-xs text-ink-muted">{card.label}</p>
            </div>
            <p className="mt-2 text-2xl font-semibold tracking-tight text-ink dark:text-ink-inverse">
              <AnimatedCounter value={card.value} />
            </p>
          </GlassPanel>
        </motion.div>
      ))}
    </section>
  );
}
