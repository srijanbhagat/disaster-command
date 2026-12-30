"use client";

import { cn } from "@/lib/utils";

interface ProgressBarProps {
  value: number;
  className?: string;
  label?: string;
  showValue?: boolean;
  colorThresholds?: boolean;
  customColor?: string;
}

export function ProgressBar({ value, className, label, showValue = false, colorThresholds = false, customColor }: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, value));

  const barColor = customColor
    ? customColor
    : colorThresholds
      ? clamped >= 85
        ? "#EF4444"
        : clamped >= 65
          ? "#F59E0B"
          : clamped >= 40
            ? "#2563EB"
            : "#10B981"
      : "#2563EB";

  return (
    <div className={cn("flex flex-col gap-1", className)}>
      {(label || showValue) && (
        <div className="flex justify-between text-xs text-ink-muted">
          {label && <span>{label}</span>}
          {showValue && <span className="font-medium text-ink dark:text-white">{Math.round(clamped)}%</span>}
        </div>
      )}
      <div className="h-1.5 w-full rounded-full bg-black/10 dark:bg-white/10">
        <div
          className="h-full rounded-full transition-all duration-700 ease-out"
          style={{ width: `${clamped}%`, backgroundColor: barColor }}
        />
      </div>
    </div>
  );
}

interface OccupancyRingProps {
  value: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  sublabel?: string;
  customColor?: string;
}

export function OccupancyRing({ value, size = 72, strokeWidth = 10, label, sublabel, customColor }: OccupancyRingProps) {
  const clamped = Math.min(100, Math.max(0, value));
  const r = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * r;
  const offset = circumference * (1 - clamped / 100);

  const ringColor = customColor
    ? customColor
    : clamped >= 85
      ? "#EF4444"
      : clamped >= 65
        ? "#F59E0B"
        : clamped >= 40
          ? "#2563EB"
          : "#10B981";

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="currentColor"
          className="text-slate-200 dark:text-slate-700/60"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={ringColor}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 0.8s cubic-bezier(0.16,1,0.3,1)" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className="font-semibold tabular-nums"
          style={{ fontSize: size * 0.18, color: ringColor }}
        >
          {Math.round(clamped)}%
        </span>
        {sublabel && (
          <span className="text-[10px] text-slate-400">{sublabel}</span>
        )}
      </div>
    </div>
  );
}