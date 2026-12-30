import { cn } from "@/lib/utils";
import { HTMLAttributes, forwardRef } from "react";

export interface GlassPanelProps extends HTMLAttributes<HTMLDivElement> {
  /** Use the stronger, more opaque glass treatment for primary surfaces like modals and the AI assistant. */
  strong?: boolean;
  /** Apply the lift-on-hover micro-interaction. */
  interactive?: boolean;
}

/**
 * The foundational frosted-glass surface used throughout the platform —
 * dashboard cards, overlay panels, the AI assistant, and floating
 * landing-page widgets. Built as a single primitive so the glass
 * treatment stays consistent and can be tuned globally via globals.css.
 */
export const GlassPanel = forwardRef<HTMLDivElement, GlassPanelProps>(
  ({ className, strong = false, interactive = false, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "rounded-2xl",
          strong ? "glass-panel-strong" : "glass-panel",
          interactive && "glass-hover",
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

GlassPanel.displayName = "GlassPanel";
