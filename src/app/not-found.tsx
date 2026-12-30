import Link from "next/link";
import { ArrowRight, Radio } from "lucide-react";
import { GlassPanel } from "@/components/ui/glass-panel";
import { Button } from "@/components/ui/button";

/**
 * 404 page styled to match the platform's calm aesthetic — no harsh
 * error-state colors, just a clear message and a path back to the
 * command center.
 */
export default function NotFound() {
  return (
    <main className="ambient-mesh flex min-h-screen items-center justify-center bg-canvas px-6 dark:bg-canvas-dark">
      <GlassPanel strong className="flex max-w-md flex-col items-center p-10 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-600 shadow-glow-accent">
          <Radio className="h-7 w-7 text-white" />
        </div>

        <p className="mt-6 font-mono text-sm font-medium text-ink-muted">404</p>
        <h1 className="mt-2 text-display-sm text-ink dark:text-ink-inverse">
          Page not found
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-muted">
          This route doesn&apos;t exist in the command platform. You may have
          followed an outdated link or mistyped a URL.
        </p>

        <div className="mt-8 flex flex-col gap-3 w-full sm:flex-row sm:justify-center">
          <Button variant="primary" asChild>
            <Link href="/dashboard">
              Go to command center
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button variant="glass" asChild>
            <Link href="/">Back to home</Link>
          </Button>
        </div>
      </GlassPanel>
    </main>
  );
}
