import { ArrowDown, ArrowRight, ArrowUp, type LucideIcon } from "lucide-react";
import { GlassPanel } from "./glass-panel";
import { AnimatedCounter } from "./animated-counter";
import { cn } from "@/lib/utils";

interface MetricCardProps {
  label: string;
  value: number;
  suffix?: string;
  decimals?: number;
  delta?: number;
  trend?: "up" | "down" | "flat";
  icon?: LucideIcon;
  /** Render with the strong glass treatment, used for hero overlay cards. */
  floating?: boolean;
  className?: string;
}

const trendConfig = {
  up: { icon: ArrowUp, className: "text-success-600 dark:text-success-400" },
  down: { icon: ArrowDown, className: "text-critical-600 dark:text-critical-400" },
  flat: { icon: ArrowRight, className: "text-ink-muted" },
};

/**
 * Reusable KPI display: large animated number, label, optional trend
 * delta, and an icon accent. Used both as floating cards on the landing
 * hero and as grid tiles inside the command center.
 */
export function MetricCard({
  label,
  value,
  suffix,
  decimals,
  delta,
  trend,
  icon: Icon,
  floating = false,
  className,
}: MetricCardProps) {
  const Trend = trend ? trendConfig[trend] : null;

  return (
    <GlassPanel
      strong={floating}
      interactive
      className={cn("p-5", floating && "animate-float-slow", className)}
    >
      <div className="flex items-start justify-between">
        <p className="text-sm text-ink-muted">{label}</p>
        {Icon && (
          <div className="rounded-lg bg-accent-50 p-2 dark:bg-accent-900/30">
            <Icon className="h-4 w-4 text-accent-600 dark:text-accent-400" />
          </div>
        )}
      </div>
      <div className="mt-3 flex items-baseline gap-2">
        <span className="text-metric tracking-tight text-ink dark:text-ink-inverse">
          <AnimatedCounter value={value} suffix={suffix} decimals={decimals} />
        </span>
      </div>
      {Trend && delta !== undefined && (
        <div className={cn("mt-2 flex items-center gap-1 text-xs font-medium", Trend.className)}>
          <Trend.icon className="h-3.5 w-3.5" />
          <span>{delta === 0 ? "No change" : `${Math.abs(delta)}% vs. last 24h`}</span>
        </div>
      )}
    </GlassPanel>
  );
}
