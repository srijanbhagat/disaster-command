"use client";

import { useEffect, useRef } from "react";
import { useInView, useMotionValue, useSpring, useTransform, motion } from "framer-motion";
import { formatNumber } from "@/lib/utils";

interface AnimatedCounterProps {
  value: number;
  /** Optional suffix such as "%" or "km" rendered immediately after the number. */
  suffix?: string;
  /** Number of decimal places to display. */
  decimals?: number;
  className?: string;
}

/**
 * Counts up to `value` with a calm spring easing once it scrolls into
 * view. Used for the landing-page hero metrics and dashboard KPI cards
 * to give a sense of a "live" platform without distracting motion.
 */
export function AnimatedCounter({ value, suffix = "", decimals = 0, className }: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const motionValue = useMotionValue(0);
  const springValue = useSpring(motionValue, { damping: 28, stiffness: 90 });
  const isInView = useInView(ref, { once: true, margin: "-10% 0px" });

  useEffect(() => {
    if (isInView) {
      motionValue.set(value);
    }
  }, [isInView, value, motionValue]);

  const display = useTransform(springValue, (latest) => {
    const rounded = decimals > 0 ? Number(latest.toFixed(decimals)) : Math.round(latest);
    return `${formatNumber(rounded)}${suffix}`;
  });

  return (
    <motion.span ref={ref} className={className}>
      {display}
    </motion.span>
  );
}
