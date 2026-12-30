"use client";

import { useState } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { MobileNav } from "@/components/layout/mobile-nav";

/**
 * Shared shell for every /dashboard/* route. Renders the persistent
 * sidebar (desktop) and the slide-in MobileNav drawer (mobile/tablet).
 * Must be a client component to hold the drawer open/close state.
 */
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Clone children to inject onMenuClick into the Topbar that each
  // page renders. Since each page renders its own <Topbar>, we pass
  // the handler down via a shared context rather than prop-drilling
  // through an unknown page tree — but for simplicity here we provide
  // a globally accessible open function via a data attribute on the
  // layout root that MobileNavTrigger buttons can reference.
  return (
    <div className="ambient-mesh flex min-h-screen bg-canvas dark:bg-canvas-dark">
      <Sidebar />
      <MobileNav open={mobileNavOpen} onClose={() => setMobileNavOpen(false)} />

      {/* Clickable overlay trigger for topbar hamburger buttons */}
      <div
        className="flex min-h-screen flex-1 flex-col"
        data-mobile-nav-trigger
        onClick={(e) => {
          // Topbar hamburger buttons have aria-label="Open navigation menu"
          const target = e.target as HTMLElement;
          const btn = target.closest('button[aria-label="Open navigation menu"]');
          if (btn) {
            e.stopPropagation();
            setMobileNavOpen(true);
          }
        }}
      >
        {children}
      </div>
    </div>
  );
}
