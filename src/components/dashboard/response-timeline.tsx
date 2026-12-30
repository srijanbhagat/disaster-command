"use client";

import { motion } from "framer-motion";
import { Check, Circle, Loader2 } from "lucide-react";
import { GlassPanel } from "@/components/ui/glass-panel";
import { timelineStages } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

/**
 * Horizontal response timeline showing the six standard stages of a
 * disaster response — from alert through recovery — with the current
 * stage highlighted. The connecting line fills progressively to
 * communicate overall progress at a glance.
 */
export function ResponseTimeline() {
  const completedCount = timelineStages.filter((s) => s.status === "complete").length;
  const progressPercent = (completedCount / (timelineStages.length - 1)) * 100;

  return (
    <GlassPanel className="p-5">
      <div>
        <h2 className="text-sm font-semibold text-ink dark:text-ink-inverse">
          Response timeline — INC-2026-0142
        </h2>
        <p className="text-xs text-ink-muted">Sone embankment breach, Bhojpur sector</p>
      </div>

      <div className="relative mt-8 overflow-x-auto pb-2">
        <div className="relative flex min-w-[640px] items-start justify-between">
          {/* Background connector line */}
          <div className="absolute left-0 right-0 top-4 h-0.5 bg-ink/10 dark:bg-white/10" />
          {/* Progress fill */}
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            className="absolute left-0 top-4 h-0.5 bg-accent-600"
          />

          {timelineStages.map((stage, i) => (
            <div key={stage.id} className="relative z-10 flex w-full flex-col items-center text-center">
              <motion.div
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.5, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full border-2 bg-canvas dark:bg-canvas-dark",
                  stage.status === "complete" && "border-accent-600 bg-accent-600",
                  stage.status === "active" && "border-accent-600",
                  stage.status === "pending" && "border-ink/15 dark:border-white/15"
                )}
              >
                {stage.status === "complete" && <Check className="h-4 w-4 text-white" />}
                {stage.status === "active" && (
                  <Loader2 className="h-4 w-4 animate-spin text-accent-600" />
                )}
                {stage.status === "pending" && <Circle className="h-2 w-2 fill-current text-ink/20 dark:text-white/20" />}
              </motion.div>

              <p
                className={cn(
                  "mt-3 text-xs font-medium",
                  stage.status === "pending" ? "text-ink-muted" : "text-ink dark:text-ink-inverse"
                )}
              >
                {stage.label}
              </p>
              {stage.timestamp && <p className="mt-0.5 text-[11px] text-ink-muted">{stage.timestamp}</p>}
              <p className="mt-1 max-w-[140px] text-[11px] leading-relaxed text-ink-muted">
                {stage.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </GlassPanel>
  );
}
