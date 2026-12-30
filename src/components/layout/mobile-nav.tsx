"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity, Boxes, CloudRain, Globe2, Home,
  LifeBuoy, Map as MapIcon, Radio, Sparkles,
  Tent, Cross, X,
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

interface MobileNavProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Slide-in navigation drawer for mobile/tablet viewports.
 * Mirrors the desktop sidebar's structure and active-state logic
 * exactly, so navigation feels consistent across breakpoints.
 */
export function MobileNav({ open, onClose }: MobileNavProps) {
  const pathname = usePathname();

  // Lock body scroll while drawer is open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  // Close on route change
  useEffect(() => { onClose(); }, [pathname, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-40 bg-ink/30 backdrop-blur-sm lg:hidden"
            onClick={onClose}
          />

          {/* Drawer panel */}
          <motion.aside
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-ink/5 bg-canvas/95 px-4 py-6 backdrop-blur-glass dark:border-white/5 dark:bg-canvas-dark/95 lg:hidden"
          >
            {/* Header */}
            <div className="mb-8 flex items-center justify-between px-2">
              <Link href="/" className="flex items-center gap-2.5" onClick={onClose}>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-600 shadow-glow-accent">
                  <Radio className="h-4.5 w-4.5 text-white" />
                </div>
                <div className="leading-tight">
                  <p className="text-sm font-semibold text-ink dark:text-ink-inverse">Sahyog</p>
                  <p className="text-[11px] text-ink-muted">Command Intelligence</p>
                </div>
              </Link>
              <button
                onClick={onClose}
                className="rounded-lg p-1.5 text-ink-muted hover:bg-ink/5 dark:hover:bg-white/5"
                aria-label="Close navigation"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Nav links */}
            <nav className="flex flex-1 flex-col gap-1">
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-200",
                      isActive
                        ? "bg-accent-50 text-accent-700 dark:bg-accent-900/30 dark:text-accent-400"
                        : "text-ink-muted hover:bg-ink/5 hover:text-ink dark:hover:bg-white/5 dark:hover:text-ink-inverse"
                    )}
                  >
                    <item.icon className="h-4.5 w-4.5 shrink-0" />
                    {item.label}
                    {isActive && (
                      <span className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full bg-accent-600" />
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Status footer */}
            <div className="mt-auto rounded-2xl border border-ink/5 p-4 dark:border-white/5">
              <div className="flex items-center gap-2 text-xs font-medium text-ink-muted">
                <span className="status-dot bg-success-500 text-success-500" />
                All systems operational
              </div>
              <p className="mt-2 text-[11px] text-ink-muted">Data feeds synced 12s ago</p>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
