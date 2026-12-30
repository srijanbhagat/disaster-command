import { cn } from "@/lib/utils";
import type { SeverityLevel } from "@/types";
import { HTMLAttributes } from "react";

interface StatusBadgeProps extends HTMLAttributes<HTMLSpanElement> {
  severity?: SeverityLevel;
  status?: string;
  /** Render a pulsing indicator dot before the label — used for active/critical states. */
  pulse?: boolean;
}

const severityConfig: Record<
  SeverityLevel,
  { label: string; bg: string; text: string; dot: string }
> = {
  critical: {
    label: "Critical",
    bg: "bg-rose-500/15 dark:bg-rose-500/25 border border-rose-500/30",
    text: "text-rose-700 dark:text-rose-300 font-semibold",
    dot: "bg-rose-500 dark:bg-rose-400",
  },
  warning: {
    label: "Warning",
    bg: "bg-amber-500/15 dark:bg-amber-500/25 border border-amber-500/30",
    text: "text-amber-700 dark:text-amber-300 font-semibold",
    dot: "bg-amber-500 dark:bg-amber-400",
  },
  advisory: {
    label: "Advisory",
    bg: "bg-sky-500/15 dark:bg-sky-500/25 border border-sky-500/30",
    text: "text-sky-700 dark:text-sky-300 font-semibold",
    dot: "bg-sky-500 dark:bg-sky-400",
  },
  resolved: {
    label: "Resolved",
    bg: "bg-emerald-500/15 dark:bg-emerald-500/25 border border-emerald-500/30",
    text: "text-emerald-700 dark:text-emerald-300 font-semibold",
    dot: "bg-emerald-500 dark:bg-emerald-400",
  },
};

function getStatusConfig(status: string): { label: string; bg: string; text: string; dot: string } {
  const s = status.toLowerCase().replace(/_/g, "-");

  if (s.includes("deployed")) {
    return {
      label: "Deployed",
      bg: "bg-emerald-500/15 dark:bg-emerald-500/25 border border-emerald-500/30",
      text: "text-emerald-700 dark:text-emerald-300 font-semibold",
      dot: "bg-emerald-500 dark:bg-emerald-400",
    };
  }
  if (s.includes("en-route") || s.includes("route") || s.includes("transit")) {
    return {
      label: "En route",
      bg: "bg-amber-500/15 dark:bg-amber-500/25 border border-amber-500/30",
      text: "text-amber-700 dark:text-amber-300 font-semibold",
      dot: "bg-amber-500 dark:bg-amber-400",
    };
  }
  if (s.includes("standby")) {
    return {
      label: "Standby",
      bg: "bg-indigo-500/15 dark:bg-indigo-500/25 border border-indigo-500/30",
      text: "text-indigo-700 dark:text-indigo-300 font-semibold",
      dot: "bg-indigo-500 dark:bg-indigo-400",
    };
  }
  if (s.includes("returning")) {
    return {
      label: "Returning",
      bg: "bg-purple-500/15 dark:bg-purple-500/25 border border-purple-500/30",
      text: "text-purple-700 dark:text-purple-300 font-semibold",
      dot: "bg-purple-500 dark:bg-purple-400",
    };
  }
  if (s.includes("capacity") || s.includes("full") || s.includes("congested")) {
    return {
      label: status,
      bg: "bg-amber-500/15 dark:bg-amber-500/25 border border-amber-500/30",
      text: "text-amber-700 dark:text-amber-300 font-semibold",
      dot: "bg-amber-500 dark:bg-amber-400",
    };
  }
  if (s.includes("open") || s.includes("clear") || s.includes("active")) {
    return {
      label: status,
      bg: "bg-emerald-500/15 dark:bg-emerald-500/25 border border-emerald-500/30",
      text: "text-emerald-700 dark:text-emerald-300 font-semibold",
      dot: "bg-emerald-500 dark:bg-emerald-400",
    };
  }
  if (s.includes("trauma") || s.includes("ready")) {
    return {
      label: status,
      bg: "bg-purple-500/15 dark:bg-purple-500/25 border border-purple-500/30",
      text: "text-purple-700 dark:text-purple-300 font-semibold",
      dot: "bg-purple-500 dark:bg-purple-400",
    };
  }
  if (s.includes("normal") || s.includes("monitoring")) {
    return {
      label: status,
      bg: "bg-teal-500/15 dark:bg-teal-500/25 border border-teal-500/30",
      text: "text-teal-700 dark:text-teal-300 font-semibold",
      dot: "bg-teal-500 dark:bg-teal-400",
    };
  }
  if (s.includes("blocked") || s.includes("closed")) {
    return {
      label: status,
      bg: "bg-rose-500/15 dark:bg-rose-500/25 border border-rose-500/30",
      text: "text-rose-700 dark:text-rose-300 font-semibold",
      dot: "bg-rose-500 dark:bg-rose-400",
    };
  }

  return {
    label: status,
    bg: "bg-sky-500/15 dark:bg-sky-500/25 border border-sky-500/30",
    text: "text-sky-700 dark:text-sky-300 font-semibold",
    dot: "bg-sky-500 dark:bg-sky-400",
  };
}

/**
 * Compact pill used to communicate incident severity or item status.
 */
export function StatusBadge({ severity, status, pulse = false, className, ...props }: StatusBadgeProps) {
  const config = severity
    ? severityConfig[severity]
    : status
    ? getStatusConfig(status)
    : severityConfig.advisory;

  const isPulsing = pulse || (status && (status.toLowerCase().includes("deployed") || status.toLowerCase().includes("active")));

  return (
    <span
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold leading-none capitalize shrink-0",
        config.bg,
        config.text,
        className
      )}
      {...props}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full shrink-0", config.dot, isPulsing && "animate-pulse")} />
      <span className="leading-none">{config.label}</span>
    </span>
  );
}
