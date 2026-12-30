"use client";

import { useEffect } from "react";
import { RefreshCw, Radio } from "lucide-react";
import { GlassPanel } from "@/components/ui/glass-panel";
import { Button } from "@/components/ui/button";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

/**
 * Next.js App Router global error boundary. Shown when an unhandled
 * error bubbles up from any page — styled to stay calm and give
 * operators a clear path to recovery without panic-inducing red screens.
 */
export default function GlobalError({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    console.error("[Sahyog] Unhandled error:", error);
  }, [error]);

  return (
    <html lang="en">
      <body className="flex min-h-screen items-center justify-center bg-canvas px-6 font-sans antialiased">
        <GlassPanel strong className="flex max-w-md flex-col items-center p-10 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-warning-600">
            <Radio className="h-7 w-7 text-white" />
          </div>

          <h1 className="mt-6 text-2xl font-semibold tracking-tight text-ink">
            Something went wrong
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted">
            An unexpected error occurred in the command platform.
            {error.digest && (
              <> Error ID: <span className="font-mono text-xs">{error.digest}</span></>
            )}
          </p>

          <Button variant="primary" className="mt-8" onClick={reset}>
            <RefreshCw className="h-4 w-4" />
            Try again
          </Button>
        </GlassPanel>
      </body>
    </html>
  );
}
