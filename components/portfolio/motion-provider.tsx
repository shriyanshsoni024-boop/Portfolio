"use client";

import { MotionConfig } from "framer-motion";
import type { JSX, ReactNode } from "react";

/**
 * Client-side MotionConfig wrapper ensuring prefers-reduced-motion
 * is honored globally across every Framer Motion transition.
 */
export function MotionProvider({
  children,
}: {
  readonly children: ReactNode;
}): JSX.Element {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
