"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  Search,
  X,
  AlertTriangle,
  Home,
  Building2,
  Shield,
  Navigation,
  ArrowRight,
  Filter,
} from "lucide-react";
import {
  incidents,
  shelters,
  hospitals,
  rescueTeams,
  evacuationRoutes,
} from "@/lib/mock-data";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatNumber } from "@/lib/utils";

type SearchCategory = "all" | "incidents" | "shelters" | "hospitals" | "rescueTeams" | "routes";

interface SearchResultItem {
  id: string;
  title: string;
  subtitle: string;
  category: "Incident" | "Shelter" | "Hospital" | "Rescue Team" | "Evacuation Route";
  severity?: "critical" | "warning" | "advisory" | "resolved";
  status?: string;
  href: string;
  details?: string;
}

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function GlobalSearchModal({ isOpen, onClose }: GlobalSearchModalProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<SearchCategory>("all");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Reset selected index & focus input whenever query or category changes
  useEffect(() => {
    setSelectedIndex(0);
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [category, query, isOpen]);

  // Scroll selected item into view when navigating with arrow keys
  useEffect(() => {
    if (itemRefs.current[selectedIndex]) {
      itemRefs.current[selectedIndex]?.scrollIntoView({
        block: "nearest",
        behavior: "smooth",
      });
    }
  }, [selectedIndex]);

  // Compute search results based on query and selected category
  const results = useMemo<SearchResultItem[]>(() => {
    const q = query.trim().toLowerCase();
    const items: SearchResultItem[] = [];

    // Incidents
    if (category === "all" || category === "incidents") {
      incidents.forEach((inc) => {
        const id = inc.id || "";
        const title = inc.title || "";
        const district = inc.district || "";
        const desc = inc.description || "";
        if (
          !q ||
          id.toLowerCase().includes(q) ||
          title.toLowerCase().includes(q) ||
          district.toLowerCase().includes(q) ||
          desc.toLowerCase().includes(q)
        ) {
          items.push({
            id: inc.id,
            title: inc.title,
            subtitle: `${inc.district}, ${inc.region} • ${formatNumber(inc.affectedPopulation)} affected`,
            category: "Incident",
            severity: inc.severity,
            href: `/dashboard/incidents?id=${inc.id}`,
            details: inc.id,
          });
        }
      });
    }

    // Shelters
    if (category === "all" || category === "shelters") {
      shelters.forEach((shelter) => {
        const id = shelter.id || "";
        const name = shelter.name || "";
        const region = shelter.region || "";
        const resources = shelter.resources || [];
        if (
          !q ||
          id.toLowerCase().includes(q) ||
          name.toLowerCase().includes(q) ||
          region.toLowerCase().includes(q) ||
          resources.some((r) => (r || "").toLowerCase().includes(q))
        ) {
          items.push({
            id: shelter.id,
            title: shelter.name,
            subtitle: `${shelter.region} • Occupancy ${formatNumber(shelter.occupancy)} / ${formatNumber(shelter.capacity)}`,
            category: "Shelter",
            status: shelter.occupancy / shelter.capacity >= 0.9 ? "Near Capacity" : "Open",
            href: `/dashboard/shelters`,
            details: resources.join(" • "),
          });
        }
      });
    }

    // Hospitals
    if (category === "all" || category === "hospitals") {
      hospitals.forEach((hosp) => {
        const id = hosp.id || "";
        const name = hosp.name || "";
        const region = hosp.region || "";
        if (
          !q ||
          id.toLowerCase().includes(q) ||
          name.toLowerCase().includes(q) ||
          region.toLowerCase().includes(q)
        ) {
          items.push({
            id: hosp.id,
            title: hosp.name,
            subtitle: `${hosp.region} • Beds ${hosp.bedsOccupied}/${hosp.bedCapacity} • ${hosp.icuAvailable} ICU available`,
            category: "Hospital",
            status: hosp.traumaReady ? "Trauma Ready" : "Normal",
            href: `/dashboard/hospitals`,
            details: `ICU: ${hosp.icuAvailable}`,
          });
        }
      });
    }

    // Rescue Teams
    if (category === "all" || category === "rescueTeams") {
      rescueTeams.forEach((team) => {
        const id = team.id || "";
        const name = team.name || "";
        const type = team.type || "";
        const status = team.status || "";
        if (
          !q ||
          id.toLowerCase().includes(q) ||
          name.toLowerCase().includes(q) ||
          type.toLowerCase().includes(q) ||
          status.toLowerCase().includes(q)
        ) {
          items.push({
            id: team.id,
            title: team.name,
            subtitle: `${team.type ? team.type.replace("-", " ") : "team"} • ${team.personnel} personnel • Status: ${team.status}`,
            category: "Rescue Team",
            status: team.status,
            href: `/dashboard/rescue-teams`,
            details: `Assigned: ${team.assignedIncidentId || "None"}`,
          });
        }
      });
    }

    // Evacuation Routes
    if (category === "all" || category === "routes") {
      evacuationRoutes.forEach((route) => {
        const fromStr = (route as unknown as Record<string, unknown>).from ? String((route as unknown as Record<string, unknown>).from) : "";
        const toStr = (route as unknown as Record<string, unknown>).to ? String((route as unknown as Record<string, unknown>).to) : "";
        const nameStr = route.name || "";
        const idStr = route.id || "";
        const statusStr = route.status || "";

        if (
          !q ||
          idStr.toLowerCase().includes(q) ||
          nameStr.toLowerCase().includes(q) ||
          statusStr.toLowerCase().includes(q) ||
          (fromStr && fromStr.toLowerCase().includes(q)) ||
          (toStr && toStr.toLowerCase().includes(q))
        ) {
          items.push({
            id: route.id,
            title: route.name,
            subtitle: `${fromStr || "Origin"} ➔ ${toStr || "Destination"} • Status: ${route.status}`,
            category: "Evacuation Route",
            status: route.status,
            href: `/dashboard/map`,
          });
        }
      });
    }

    return items;
  }, [query, category]);

  const handleSelectResult = (item: SearchResultItem) => {
    onClose();
    router.push(item.href);
  };

  // Global window keydown listener for seamless navigation anywhere inside modal
  useEffect(() => {
    if (!isOpen) return;

    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }

      if (results.length === 0) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev < results.length - 1 ? prev + 1 : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : results.length - 1));
      } else if (e.key === "Enter") {
        // Avoid intercepting Enter key if focused on specific action buttons
        if (
          document.activeElement?.tagName === "BUTTON" &&
          (document.activeElement as HTMLElement).dataset.categoryPill === "true"
        ) {
          return;
        }
        if (results[selectedIndex]) {
          e.preventDefault();
          handleSelectResult(results[selectedIndex]);
        }
      }
    };

    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => window.removeEventListener("keydown", handleGlobalKeyDown);
  }, [isOpen, results, selectedIndex, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-canvas-dark/60 backdrop-blur-md transition-opacity duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl border border-ink/10 bg-canvas-elevated/95 dark:border-white/10 dark:bg-canvas-dark/95 shadow-2xl overflow-hidden backdrop-blur-glass transition-all duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Header Input */}
        <div className="relative flex items-center border-b border-ink/5 dark:border-white/10 px-4 py-3.5">
          <Search className="h-5 w-5 text-accent-600 dark:text-accent-400 mr-3 shrink-0" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Search incidents, shelters, hospitals, rescue teams, routes…"
            className="w-full bg-transparent text-base text-ink dark:text-ink-inverse placeholder:text-ink-muted focus:outline-none"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className="p-1 rounded-md text-ink-muted hover:bg-ink/5 dark:hover:bg-white/5 mr-1"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-ink-muted hover:bg-ink/5 dark:hover:bg-white/5 text-xs font-medium border border-ink/10 dark:border-white/10"
          >
            ESC
          </button>
        </div>

        {/* Category Pills with smooth sliding layoutId spring animation */}
        <div className="relative flex items-center gap-1.5 px-4 py-2 border-b border-ink/5 dark:border-white/5 bg-canvas/30 dark:bg-white/5 overflow-x-auto text-xs">
          <Filter className="h-3.5 w-3.5 text-ink-muted mr-1 shrink-0" />
          {(
            [
              { id: "all", label: "All" },
              { id: "incidents", label: "Incidents" },
              { id: "shelters", label: "Shelters" },
              { id: "hospitals", label: "Hospitals" },
              { id: "rescueTeams", label: "Rescue Teams" },
              { id: "routes", label: "Routes" },
            ] as const
          ).map((cat) => {
            const isSelected = category === cat.id;
            return (
              <motion.button
                key={cat.id}
                data-category-pill="true"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setCategory(cat.id);
                  setSelectedIndex(0);
                  inputRef.current?.focus();
                }}
                className={`relative px-3 py-1 rounded-full whitespace-nowrap text-xs font-medium transition-colors ${
                  isSelected
                    ? "text-white dark:text-white"
                    : "text-ink-muted hover:text-ink dark:hover:text-ink-inverse"
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="activeSearchCategoryPill"
                    className="absolute inset-0 rounded-full bg-accent-600 dark:bg-accent-500 shadow-md"
                    transition={{ type: "spring", stiffness: 450, damping: 30 }}
                  />
                )}
                <span className="relative z-10">{cat.label}</span>
              </motion.button>
            );
          })}
        </div>

        {/* Results List */}
        <div className="max-h-[60vh] overflow-y-auto thin-scrollbar p-2 pr-3">
          {results.length === 0 ? (
            <div className="p-8 text-center text-ink-muted">
              <Search className="h-8 w-8 mx-auto mb-2 opacity-40 text-ink-muted" />
              <p className="text-sm font-medium">No results found for &ldquo;{query}&rdquo;</p>
              <p className="text-xs mt-1 text-ink-muted">
                Try searching for district names like Patna, Bhojpur, or terms like flood, NDRF.
              </p>
            </div>
          ) : (
            <div className="space-y-1">
              {results.map((item, idx) => {
                const isSelected = idx === selectedIndex;
                return (
                  <div
                    key={`${item.category}-${item.id}`}
                    ref={(el) => {
                      itemRefs.current[idx] = el;
                    }}
                    onClick={() => handleSelectResult(item)}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    className={`flex items-center justify-between p-3 rounded-xl cursor-pointer transition-colors ${
                      isSelected
                        ? "bg-accent-500/15 text-accent-800 dark:bg-accent-500/25 dark:text-accent-200 ring-1 ring-accent-500/40 shadow-sm"
                        : "hover:bg-ink/5 dark:hover:bg-white/5 text-ink dark:text-ink-inverse"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="p-2 rounded-lg bg-ink/5 dark:bg-white/10 shrink-0 text-ink-muted">
                        {item.category === "Incident" && <AlertTriangle className="h-4 w-4 text-critical-600" />}
                        {item.category === "Shelter" && <Home className="h-4 w-4 text-accent-600" />}
                        {item.category === "Hospital" && <Building2 className="h-4 w-4 text-purple-500" />}
                        {item.category === "Rescue Team" && <Shield className="h-4 w-4 text-amber-500" />}
                        {item.category === "Evacuation Route" && <Navigation className="h-4 w-4 text-emerald-500" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-sm truncate text-ink dark:text-ink-inverse">{item.title}</p>
                        <p className="text-xs text-ink-muted truncate mt-0.5">{item.subtitle}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 ml-3">
                      <span
                        className={`hidden sm:inline-block text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md border shrink-0 ${
                          item.category === "Incident"
                            ? "bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/20"
                            : item.category === "Shelter"
                            ? "bg-sky-500/10 text-sky-700 dark:text-sky-400 border-sky-500/20"
                            : item.category === "Hospital"
                            ? "bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/20"
                            : item.category === "Rescue Team"
                            ? "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20"
                            : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20"
                        }`}
                      >
                        {item.category}
                      </span>
                      {item.severity ? (
                        <StatusBadge severity={item.severity} />
                      ) : item.status ? (
                        <StatusBadge status={item.status} />
                      ) : null}
                      <ArrowRight className={`h-4 w-4 text-accent-600 dark:text-accent-400 transition-all ${isSelected ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-1"}`} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="flex items-center justify-between px-4 py-2.5 border-t border-ink/5 dark:border-white/10 bg-canvas/40 dark:bg-white/5 text-[11px] text-ink-muted">
          <span>Navigate with <kbd className="px-1 py-0.5 rounded bg-ink/10 dark:bg-white/10">↑</kbd> <kbd className="px-1 py-0.5 rounded bg-ink/10 dark:bg-white/10">↓</kbd>, press <kbd className="px-1 py-0.5 rounded bg-ink/10 dark:bg-white/10">Enter</kbd> to select</span>
          <span>Press <kbd className="px-1 py-0.5 rounded bg-ink/10 dark:bg-white/10">Ctrl+K</kbd> to toggle</span>
        </div>
      </div>
    </div>
  );
}
