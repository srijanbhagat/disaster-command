"use client";

import { Moon, Sun, Monitor } from "lucide-react";
import { useTheme } from "./theme-provider";
import { cn } from "@/lib/utils";

/**
 * Compact three-way theme toggle: light → dark → system.
 * Rendered as an icon button in the topbar — no dropdown, just cycles
 * through the three states on successive clicks.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();

  const cycle = () => {
    if (theme === "light") setTheme("dark");
    else if (theme === "dark") setTheme("system");
    else setTheme("light");
  };

  const Icon = theme === "dark" ? Moon : theme === "light" ? Sun : Monitor;
  const label = theme === "dark" ? "Dark mode" : theme === "light" ? "Light mode" : "System theme";

  return (
    <button
      onClick={cycle}
      aria-label={`Current: ${label}. Click to cycle theme.`}
      className={cn(
        "flex h-10 w-10 items-center justify-center rounded-xl text-ink-muted transition-colors hover:bg-ink/5 hover:text-ink dark:hover:bg-white/5 dark:hover:text-ink-inverse",
        className
      )}
    >
      <Icon className="h-4.5 w-4.5" />
    </button>
  );
}
