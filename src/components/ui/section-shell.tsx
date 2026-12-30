"use client";

import { motion } from "framer-motion";
import { type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatItem {
  label: string;
  value: string | number;
  color?: "default" | "critical" | "warning" | "success" | "accent";
}

interface SectionShellProps {
  icon: LucideIcon;
  iconColor?: string;
  title: string;
  subtitle: string;
  stats?: StatItem[];
  children: React.ReactNode;
  className?: string;
}

const statColorMap: Record<string, string> = {
  default: "text-ink dark:text-ink-inverse",
  critical: "text-critical-600 dark:text-critical-400",
  warning: "text-warning-600 dark:text-warning-400",
  success: "text-success-600 dark:text-success-400",
  accent: "text-accent-600 dark:text-accent-400",
};

/**
 * Shared layout shell used by all 6 section pages. Provides a
 * consistent top stat-bar and animated content entrance so each page
 * feels part of the same design language without repeating boilerplate.
 */
export function SectionShell({
  icon: Icon,
  iconColor = "bg-accent-600",
  title,
  subtitle,
  stats = [],
  children,
  className,
}: SectionShellProps) {
  return (
    <div className={cn("flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8", className)}>
      {/* Page header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl", iconColor)}>
            <Icon className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-display-sm text-ink dark:text-ink-inverse">{title}</h1>
            <p className="text-sm text-ink-muted">{subtitle}</p>
          </div>
        </div>

        {/* Quick stats strip */}
        {stats.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {stats.map((stat, i) => (
              <div key={i} className="flex flex-col items-end">
                <span className={cn("text-xl font-semibold tabular-nums tracking-tight", statColorMap[stat.color ?? "default"])}>
                  {stat.value}
                </span>
                <span className="text-xs text-ink-muted">{stat.label}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Animated content area */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-1 flex-col gap-5"
      >
        {children}
      </motion.div>
    </div>
  );
}
