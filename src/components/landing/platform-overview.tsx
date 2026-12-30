"use client";

import { motion } from "framer-motion";
import {
  Activity,
  Boxes,
  CloudRain,
  Map as MapIcon,
  Sparkles,
  Tent,
  Cross,
  LifeBuoy,
} from "lucide-react";
import { GlassPanel } from "@/components/ui/glass-panel";

const features = [
  {
    icon: Activity,
    title: "Live incident monitoring",
    description:
      "Real-time feed of active emergencies with severity scoring, affected population estimates, and field reports.",
  },
  {
    icon: MapIcon,
    title: "Interactive command map",
    description:
      "A GIS-grade map with emergency zones, shelters, hospitals, rescue units, and evacuation routes — all live.",
  },
  {
    icon: CloudRain,
    title: "Disaster forecasting",
    description:
      "Risk indices and rainfall trends projected 24 hours ahead, helping teams act before conditions escalate.",
  },
  {
    icon: Boxes,
    title: "Resource allocation",
    description:
      "Track deployed vs. available rescue boats, personnel, vehicles, and supplies across every sector.",
  },
  {
    icon: Tent,
    title: "Shelter management",
    description:
      "Occupancy, capacity, and available resources for every relief camp, updated as conditions change.",
  },
  {
    icon: Cross,
    title: "Hospital capacity",
    description:
      "Bed availability, ICU capacity, and trauma readiness across the regional hospital network.",
  },
  {
    icon: LifeBuoy,
    title: "Rescue team tracking",
    description:
      "Live positions and status for every deployed unit — boat teams, medical responders, and logistics convoys.",
  },
  {
    icon: Sparkles,
    title: "AI command assistant",
    description:
      "Plain-language insights and recommendations, surfaced the moment risk thresholds shift.",
  },
];

/**
 * Grid of platform capabilities shown below the hero. Each card uses
 * the same glass treatment as the dashboard so the landing page reads
 * as a preview of the real product, not a separate marketing layer.
 */
export function PlatformOverview() {
  return (
    <section id="platform" className="relative px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-10%" }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto max-w-2xl text-center"
        >
          <h2 className="text-display-md text-ink dark:text-ink-inverse">
            One platform, every decision.
          </h2>
          <p className="mt-4 text-base text-ink-muted sm:text-lg">
            Built for district collectors, state emergency operations
            centers, and national command authorities who need clarity
            when minutes matter.
          </p>
        </motion.div>

        <div className="mt-16 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-10%" }}
              transition={{ duration: 0.6, delay: (i % 4) * 0.08, ease: [0.16, 1, 0.3, 1] }}
            >
              <GlassPanel interactive className="h-full p-6">
                <div className="mb-4 inline-flex rounded-xl bg-accent-50 p-2.5 dark:bg-accent-900/30">
                  <feature.icon className="h-5 w-5 text-accent-600 dark:text-accent-400" />
                </div>
                <h3 className="text-sm font-semibold text-ink dark:text-ink-inverse">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  {feature.description}
                </p>
              </GlassPanel>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
