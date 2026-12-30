import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { forwardRef, ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium transition-all duration-300 [transition-timing-function:cubic-bezier(.16,1,.3,1)] focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary:
          "bg-accent-600 text-white shadow-glow-accent hover:bg-accent-700 active:scale-[0.98]",
        glass:
          "glass-panel hover:border-accent-300/50 hover:-translate-y-0.5 text-ink dark:text-ink-inverse",
        ghost:
          "text-ink-muted hover:text-ink dark:hover:text-ink-inverse hover:bg-ink/5",
        critical:
          "bg-critical-600 text-white shadow-glow-critical hover:bg-critical-700 active:scale-[0.98]",
        outline:
          "border border-ink/10 dark:border-white/10 bg-transparent hover:bg-ink/5 dark:hover:bg-white/5 text-ink dark:text-ink-inverse",
      },
      size: {
        sm: "h-8 px-3 text-xs",
        md: "h-10 px-4",
        lg: "h-12 px-6 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);

Button.displayName = "Button";
