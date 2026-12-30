"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import {
  Bell,
  ChevronDown,
  Menu,
  Search,
  Globe,
  Mountain,
  Waves,
  Wind,
  Compass,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { GlobalSearchModal } from "@/components/layout/global-search-modal";
import { NotificationPopover } from "@/components/layout/notification-popover";

interface TopbarProps {
  title: string;
  subtitle?: string;
  onMenuClick?: () => void;
}

const REGION_OPTIONS = [
  {
    id: "all-india",
    label: "All India (Pan-India Command)",
    sub: "National Monitoring",
    icon: Globe,
  },
  {
    id: "north",
    label: "North & Himalayan Belt",
    sub: "UK, HP, Delhi NCR",
    icon: Mountain,
  },
  {
    id: "east-ne",
    label: "East & North-East Basins",
    sub: "Assam, Bihar, Sikkim",
    icon: Waves,
  },
  {
    id: "coastal",
    label: "Coastal Cyclone Belts",
    sub: "Odisha, Gujarat, TN",
    icon: Wind,
  },
  {
    id: "south-west",
    label: "Western Ghats & South",
    sub: "Kerala, Maharashtra",
    icon: Compass,
  },
];

function RegionSelectorInner() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [regionOpen, setRegionOpen] = useState(false);
  const currentRegionId = searchParams ? searchParams.get("region") : null;
  const [selectedRegion, setSelectedRegion] = useState(() => {
    if (currentRegionId) {
      return REGION_OPTIONS.find((r) => r.id === currentRegionId) ?? REGION_OPTIONS[0];
    }
    return REGION_OPTIONS[0];
  });

  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (currentRegionId) {
      const match = REGION_OPTIONS.find((r) => r.id === currentRegionId);
      if (match) setSelectedRegion(match);
    }
  }, [currentRegionId]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setRegionOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelectRegionOption = (opt: (typeof REGION_OPTIONS)[number]) => {
    setSelectedRegion(opt);
    setRegionOpen(false);

    const params = new URLSearchParams(searchParams ? searchParams.toString() : "");
    params.set("region", opt.id);
    router.push(`${pathname}?${params.toString()}`);
  };

  const SelectedIcon = selectedRegion.icon;

  return (
    <div ref={dropdownRef} className="relative hidden sm:block">
      <button
        type="button"
        onClick={() => setRegionOpen((prev) => !prev)}
        className="flex h-10 items-center gap-2 rounded-xl border border-ink/10 bg-canvas-elevated/80 px-3 text-sm font-medium text-ink backdrop-blur-glass hover:bg-canvas-elevated transition-colors dark:border-white/10 dark:bg-white/5 dark:text-ink-inverse dark:hover:bg-white/10"
      >
        <SelectedIcon className="h-4 w-4 text-accent-600 dark:text-accent-400 shrink-0" />
        <span className="truncate max-w-[180px]">{selectedRegion.label}</span>
        <ChevronDown
          className={`h-4 w-4 text-ink-muted transition-transform duration-200 ${
            regionOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Glass Popover Menu */}
      {regionOpen && (
        <div className="absolute right-0 top-12 z-50 w-72 rounded-2xl border border-ink/10 bg-canvas-elevated/95 p-1.5 shadow-2xl backdrop-blur-glass dark:border-white/10 dark:bg-canvas-dark/95 animate-in fade-in zoom-in-95 duration-150">
          <div className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-ink-muted border-b border-ink/5 dark:border-white/5 mb-1">
            Select Monitoring Zone
          </div>
          <div className="space-y-0.5">
            {REGION_OPTIONS.map((opt) => {
              const IconComp = opt.icon;
              const isSelected = selectedRegion.id === opt.id;
              return (
                <button
                  key={opt.id}
                  onClick={() => handleSelectRegionOption(opt)}
                  className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left transition-colors ${
                    isSelected
                      ? "bg-accent-500/10 text-accent-700 dark:bg-accent-500/20 dark:text-accent-300 font-semibold"
                      : "hover:bg-ink/5 dark:hover:bg-white/5 text-ink dark:text-ink-inverse"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <IconComp
                      className={`h-4 w-4 shrink-0 ${
                        isSelected ? "text-accent-600 dark:text-accent-400" : "text-ink-muted"
                      }`}
                    />
                    <div className="truncate">
                      <p className="text-xs font-semibold leading-tight truncate">{opt.label}</p>
                      <p className="text-[10px] text-ink-muted leading-tight mt-0.5 truncate">
                        {opt.sub}
                      </p>
                    </div>
                  </div>
                  {isSelected && (
                    <Check className="h-4 w-4 text-accent-600 dark:text-accent-400 shrink-0 ml-2" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function RegionSelector() {
  return (
    <Suspense fallback={null}>
      <RegionSelectorInner />
    </Suspense>
  );
}

/**
 * Top bar shown above each dashboard section. Carries the page title,
 * a contextual region selector, global search, theme toggle, and the
 * alert bell — kept minimal so content panels remain the visual focus.
 * The hamburger button is visible on mobile/tablet, invoking the
 * MobileNav drawer via onMenuClick.
 */
export function Topbar({ title, subtitle, onMenuClick }: TopbarProps) {
  const [searchOpen, setSearchOpen] = useState(false);

  // Global Ctrl+K / Cmd+K listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-ink/5 bg-canvas/70 px-4 py-4 backdrop-blur-glass dark:border-white/5 dark:bg-canvas-dark/60 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <button
            onClick={onMenuClick}
            className="rounded-lg p-2 text-ink-muted hover:bg-ink/5 dark:hover:bg-white/5 lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-display-sm text-ink dark:text-ink-inverse">{title}</h1>
            {subtitle && <p className="text-sm text-ink-muted">{subtitle}</p>}
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Ultra-Minimal Search Trigger */}
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="flex items-center gap-1.5 h-9 rounded-full border border-ink/10 bg-canvas-elevated/40 px-3 text-xs font-medium text-ink-muted hover:bg-canvas-elevated hover:text-ink backdrop-blur-glass transition-all dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10 dark:hover:text-white"
            aria-label="Search dashboard"
            title="Search"
          >
            <Search className="h-3.5 w-3.5 text-ink-muted shrink-0" />
            <span className="hidden sm:inline text-[11px]">Search</span>
          </button>

          {/* Custom Frosted Glass Region Selector Dropdown */}
          <RegionSelector />

          <ThemeToggle />

          <NotificationPopover />
        </div>
      </header>

      {/* Global Command Palette / Search Modal */}
      <GlobalSearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}

export default Topbar;
