"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell,
  CheckCheck,
  Trash2,
  AlertTriangle,
  LifeBuoy,
  HeartPulse,
  CloudLightning,
  ChevronRight,
  ShieldAlert,
  Info,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  severity: "critical" | "warning" | "info";
  unread: boolean;
  category: "Incident" | "Rescue" | "Hospital" | "Shelter" | "Weather";
  href: string;
}

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "notif-1",
    title: "Brahmaputra Flash Flood Warning",
    message: "Water crossed +2.1m danger level. 45 villages submerged in Kamrup & Nagaon sector.",
    time: "2 mins ago",
    severity: "critical",
    unread: true,
    category: "Incident",
    href: "/dashboard/incidents",
  },
  {
    id: "notif-2",
    title: "SDRF Rescue Unit Deployed",
    message: "NDRF Team #4 dispatched to Gaurikund debris flow zone near Kedarnath.",
    time: "14 mins ago",
    severity: "critical",
    unread: true,
    category: "Rescue",
    href: "/dashboard/rescue-teams",
  },
  {
    id: "notif-3",
    title: "Hospital Capacity Threshold Alert",
    message: "AIIMS Patna Emergency Trauma Ward reached 94% occupancy rate.",
    time: "32 mins ago",
    severity: "warning",
    unread: true,
    category: "Hospital",
    href: "/dashboard/hospitals",
  },
  {
    id: "notif-4",
    title: "River Sone Embankment Watch",
    message: "Koilwar breach risk escalated. 12,400 residents instructed to move to higher ground.",
    time: "1 hour ago",
    severity: "warning",
    unread: false,
    category: "Weather",
    href: "/dashboard/shelters",
  },
  {
    id: "notif-5",
    title: "Evacuation Route Route-E4 Clear",
    message: "Debris cleared along NH-31 bypass corridor. Open for emergency vehicle priority.",
    time: "2 hours ago",
    severity: "info",
    unread: false,
    category: "Incident",
    href: "/dashboard/map",
  },
];

const categoryIcons = {
  Incident: AlertTriangle,
  Rescue: LifeBuoy,
  Hospital: HeartPulse,
  Shelter: ShieldAlert,
  Weather: CloudLightning,
};

const STORAGE_KEY = "sahyog_notifications_state_v1";

export function NotificationPopover() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [activeFilter, setActiveFilter] = useState<"all" | "unread" | "critical">("all");
  const popoverRef = useRef<HTMLDivElement>(null);

  // Sync state from localStorage on client mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length >= 0) {
          setNotifications(parsed);
        }
      }
    } catch {
      // Fallback
    }
  }, []);

  // Helper to update state and localStorage consistently
  const updateNotifications = useCallback((updater: (prev: NotificationItem[]) => NotificationItem[]) => {
    setNotifications((prev) => {
      const next = updater(prev);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch (err) {
        console.error("Failed to persist notification state", err);
      }
      return next;
    });
  }, []);

  const unreadCount = notifications.filter((n) => n.unread).length;
  const hasCriticalUnread = notifications.some((n) => n.unread && n.severity === "critical");

  // Stable outside click handler
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  const handleMarkAllRead = useCallback(() => {
    updateNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  }, [updateNotifications]);

  const handleClearAll = useCallback(() => {
    updateNotifications(() => []);
  }, [updateNotifications]);

  // Click & Visit notification item: marks item as read and navigates
  const handleNotificationClick = useCallback((item: NotificationItem) => {
    updateNotifications((prev) =>
      prev.map((n) => (n.id === item.id ? { ...n, unread: false } : n))
    );
    setIsOpen(false);
    router.push(item.href);
  }, [router, updateNotifications]);

  // Toggle single notification read/unread status on dot click without navigating
  const handleToggleRead = useCallback((e: React.MouseEvent, itemId: string) => {
    e.stopPropagation();
    updateNotifications((prev) =>
      prev.map((n) => (n.id === itemId ? { ...n, unread: !n.unread } : n))
    );
  }, [updateNotifications]);

  const filteredNotifications = notifications.filter((n) => {
    if (activeFilter === "unread") return n.unread;
    if (activeFilter === "critical") return n.severity === "critical";
    return true;
  });

  return (
    <div ref={popoverRef} className="relative inline-block">
      {/* Trigger Bell Button */}
      <Button
        variant="glass"
        size="icon"
        aria-label="View alerts"
        onClick={() => setIsOpen((prev) => !prev)}
        className="relative transition-all active:scale-95"
      >
        <span className="relative flex items-center justify-center">
          <Bell className={`h-4.5 w-4.5 transition-colors duration-200 ${isOpen ? "text-accent-600 dark:text-accent-400" : ""}`} />
          {unreadCount > 0 && (
            <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white shadow-sm ring-2 ring-canvas dark:ring-canvas-dark">
              {unreadCount}
            </span>
          )}
          {hasCriticalUnread && unreadCount === 0 && (
            <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-rose-600 animate-ping" />
          )}
        </span>
      </Button>

      {/* Animated Glass Popover Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -6 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="absolute right-0 top-full mt-2.5 z-50 w-80 sm:w-96 rounded-2xl border border-ink/10 bg-canvas-elevated/95 p-3 shadow-2xl backdrop-blur-glass dark:border-white/10 dark:bg-canvas-dark/95"
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-2.5 border-b border-ink/5 dark:border-white/5">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-500/10 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400">
                  <Bell className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-ink dark:text-ink-inverse">
                    Emergency Alert Feed
                  </h3>
                  <p className="text-[11px] text-ink-muted">
                    {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount > 1 ? "s" : ""}` : "All notifications read"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    title="Mark all as read"
                    className="flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-accent-600 hover:bg-accent-50 dark:text-accent-400 dark:hover:bg-accent-950/40 transition-colors"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    <span>Read all</span>
                  </button>
                )}
                {notifications.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearAll}
                    title="Clear all"
                    className="rounded-lg p-1 text-ink-muted hover:bg-rose-500/10 hover:text-rose-600 dark:hover:bg-rose-500/20 dark:hover:text-rose-400 transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Filter Pills with Framer Motion LayoutId Sliding Animation */}
            {notifications.length > 0 && (
              <div className="flex items-center gap-1 py-2 border-b border-ink/5 dark:border-white/5">
                {(["all", "unread", "critical"] as const).map((filter) => (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => setActiveFilter(filter)}
                    className={`group relative rounded-xl px-3 py-1 text-[11px] font-semibold capitalize transition-colors duration-150 ${
                      activeFilter === filter
                        ? "text-white"
                        : "text-ink-muted hover:text-ink dark:hover:text-ink-inverse"
                    }`}
                  >
                    {activeFilter === filter && (
                      <motion.div
                        layoutId="notification-filter-pill"
                        className="absolute inset-0 rounded-xl bg-accent-600 shadow-sm"
                        transition={{ type: "spring", stiffness: 400, damping: 30 }}
                      />
                    )}
                    <span className="relative z-10">{filter}</span>
                  </button>
                ))}
              </div>
            )}

            {/* Animated Alert List */}
            <div className="mt-2 max-h-[340px] min-h-[140px] overflow-y-auto space-y-1.5 thin-scrollbar pr-0.5">
              {filteredNotifications.length === 0 ? (
                <div className="py-8 text-center">
                  <Info className="mx-auto h-8 w-8 text-ink-muted/40 mb-2" />
                  <p className="text-xs font-medium text-ink-muted">No notifications found</p>
                  <p className="text-[11px] text-ink-muted/70 mt-0.5">
                    {activeFilter !== "all"
                      ? `No ${activeFilter} alerts at this moment.`
                      : "You've cleared all emergency notifications."}
                  </p>
                </div>
              ) : (
                <AnimatePresence mode="popLayout">
                  {filteredNotifications.map((item) => {
                    const IconComp = categoryIcons[item.category] || AlertTriangle;
                    return (
                      <motion.div
                        key={item.id}
                        layout
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.96 }}
                        transition={{ duration: 0.18 }}
                        onClick={() => handleNotificationClick(item)}
                        className={`group w-full flex items-start gap-3 rounded-xl p-2.5 text-left transition-all relative border cursor-pointer ${
                          item.unread
                            ? "bg-canvas-elevated border-ink/10 dark:bg-white/5 dark:border-white/10 shadow-sm hover:border-accent-500/40"
                            : "bg-transparent border-transparent hover:bg-ink/5 dark:hover:bg-white/5 opacity-75 hover:opacity-100"
                        }`}
                      >
                        {/* Severity / Category Icon */}
                        <div
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg mt-0.5 ${
                            item.severity === "critical"
                              ? "bg-rose-500/15 text-rose-600 dark:bg-rose-500/25 dark:text-rose-400"
                              : item.severity === "warning"
                              ? "bg-amber-500/15 text-amber-600 dark:bg-amber-500/25 dark:text-amber-400"
                              : "bg-blue-500/15 text-blue-600 dark:bg-blue-500/25 dark:text-blue-400"
                          }`}
                        >
                          <IconComp className="h-4 w-4" />
                        </div>

                        {/* Main Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1">
                            <p className={`text-xs font-semibold truncate ${
                              item.unread ? "text-ink dark:text-ink-inverse" : "text-ink-muted line-through opacity-70"
                            }`}>
                              {item.title}
                            </p>
                            <span className="text-[10px] text-ink-muted shrink-0 tabular-nums">
                              {item.time}
                            </span>
                          </div>
                          <p className="text-[11px] text-ink-muted line-clamp-2 mt-0.5 leading-snug">
                            {item.message}
                          </p>
                        </div>

                        {/* Unread indicator dot & toggle button */}
                        <div className="flex items-center gap-1.5 shrink-0 self-center">
                          <button
                            type="button"
                            onClick={(e) => handleToggleRead(e, item.id)}
                            title={item.unread ? "Mark as read" : "Mark as unread"}
                            className="p-1 rounded-full hover:bg-ink/10 dark:hover:bg-white/10 transition-colors"
                          >
                            {item.unread ? (
                              <span className="block h-2.5 w-2.5 rounded-full bg-accent-600 dark:bg-accent-400 ring-2 ring-accent-400/30" />
                            ) : (
                              <span className="block h-2 w-2 rounded-full border border-ink-muted/40 bg-transparent hover:bg-ink-muted/30" />
                            )}
                          </button>
                          <ChevronRight className="h-3.5 w-3.5 text-ink-muted/0 group-hover:text-ink-muted transition-all -translate-x-1 group-hover:translate-x-0 opacity-0 group-hover:opacity-100" />
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              )}
            </div>

            {/* Footer view all link */}
            {notifications.length > 0 && (
              <div className="mt-2 pt-2 border-t border-ink/5 dark:border-white/5 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    router.push("/dashboard/incidents");
                  }}
                  className="text-xs font-semibold text-accent-600 hover:text-accent-700 dark:text-accent-400 dark:hover:text-accent-300 transition-colors"
                >
                  View all emergency incidents &rarr;
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
