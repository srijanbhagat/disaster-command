"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Activity, Boxes, CloudRain, Home,
  LifeBuoy, Map as MapIcon, Radio,
  Sparkles, Tent, Cross, Globe2,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", label: "Overview", icon: Home },
  { href: "/dashboard/map", label: "Live map", icon: MapIcon },
  { href: "/dashboard/incidents", label: "Incidents", icon: Activity },
  { href: "/dashboard/resources", label: "Resources", icon: Boxes },
  { href: "/dashboard/forecast", label: "Forecasting", icon: CloudRain },
  { href: "/dashboard/shelters", label: "Shelters", icon: Tent },
  { href: "/dashboard/hospitals", label: "Hospitals", icon: Cross },
  { href: "/dashboard/rescue-teams", label: "Rescue teams", icon: LifeBuoy },
  { href: "/dashboard/digital-twin", label: "Digital twin", icon: Globe2 },
  { href: "/dashboard/assistant", label: "AI assistant", icon: Sparkles },
];

function LiveClock() {
  const [time, setTime] = useState<string>("");

  useEffect(() => {
    const tick = () => {
      setTime(
        new Date().toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          timeZone: "Asia/Kolkata",
        }) + " IST"
      );
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <p className="mt-1 font-mono text-xs text-ink-muted tabular-nums">
      {time || "\u00a0"}
    </p>
  );
}

/**
 * Persistent left navigation for the command center. Uses a glass
 * surface that sits flush against the page edge, with a subtle active
 * indicator rather than a heavy background block — keeping focus on
 * the content panels. Includes a live IST clock in the status footer
 * to reinforce the "live operations" context.
 */
export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 hidden h-screen w-64 flex-col border-r border-ink/5 px-4 py-6 dark:border-white/5 lg:flex">
      <Link href="/" className="mb-8 flex items-center gap-2.5 px-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-600 shadow-glow-accent">
          <Radio className="h-4.5 w-4.5 text-white" />
        </div>
        <div className="leading-tight">
          <p className="text-sm font-semibold text-ink dark:text-ink-inverse">Sahyog</p>
          <p className="text-[11px] text-ink-muted">Command Intelligence</p>
        </div>
      </Link>

      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto thin-scrollbar">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-200",
                isActive
                  ? "text-accent-700 dark:text-accent-400"
                  : "text-ink-muted hover:bg-ink/5 hover:text-ink dark:hover:bg-white/5 dark:hover:text-ink-inverse"
              )}
            >
              {isActive && (
                <motion.div
                  layoutId="sidebar-active-pill"
                  className="absolute inset-0 overflow-hidden rounded-xl bg-accent-50 dark:bg-accent-900/30"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                >
                  <span className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full bg-accent-600" />
                </motion.div>
              )}
              <item.icon className="relative z-10 h-4.5 w-4.5 shrink-0" />
              <span className="relative z-10">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto rounded-2xl border border-ink/5 p-4 dark:border-white/5">
        <div className="flex items-center gap-2 text-xs font-medium text-ink-muted">
          <span className="status-dot bg-success-500 text-success-500" />
          All systems operational
        </div>
        <LiveClock />
        <p className="mt-1 text-[11px] text-ink-muted">Bihar SDMA · Flood response ops</p>
      </div>
    </aside>
  );
}
