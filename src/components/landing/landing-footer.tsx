import { Radio } from "lucide-react";

/**
 * Minimal footer reinforcing the platform's calm, institutional tone —
 * no marketing clutter, just identity and a clear path into the
 * command center.
 */
export function LandingFooter() {
  return (
    <footer className="border-t border-ink/5 px-6 py-10 dark:border-white/5">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 sm:flex-row">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-600">
            <Radio className="h-4 w-4 text-white" />
          </div>
          <span className="text-sm font-medium text-ink dark:text-ink-inverse">
            Sahyog Command Intelligence
          </span>
        </div>
        <p className="text-xs text-ink-muted">
          Built for disaster management authorities · Demonstration build
        </p>
      </div>
    </footer>
  );
}
