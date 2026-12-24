"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { JSX, ReactNode } from "react";

interface ViewportRevealProps {
  readonly children: ReactNode;
  readonly className?: string;
  readonly delay?: number;
  readonly duration?: number;
  readonly yOffset?: number;
}

/**
 * Reusable Framer Motion viewport reveal wrapper.
 * Automatically honors prefers-reduced-motion by bypassing vertical translation.
 */
export function ViewportReveal({
  children,
  className = "",
  delay = 0,
  duration = 0.7,
  yOffset = 28,
}: ViewportRevealProps): JSX.Element {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: yOffset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{
        duration,
        delay,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
