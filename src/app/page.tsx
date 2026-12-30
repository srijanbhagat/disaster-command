import { Hero } from "@/components/landing/hero";
import { PlatformOverview } from "@/components/landing/platform-overview";
import { LandingFooter } from "@/components/landing/landing-footer";

/**
 * Public landing page. The 3D Earth hero is the thesis statement for
 * the entire platform — global monitoring rendered calmly — followed
 * by a grounded overview of the command center's actual modules.
 */
export default function LandingPage() {
  return (
    <main className="ambient-mesh min-h-screen bg-canvas dark:bg-canvas-dark">
      <Hero />
      <PlatformOverview />
      <LandingFooter />
    </main>
  );
}
