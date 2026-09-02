"use client";

import React, { useEffect, useRef, type ReactNode, type JSX } from "react";

interface MagneticButtonProps {
  readonly children: ReactNode;
  readonly className?: string;
  readonly strength?: number;
  readonly isCta?: boolean;
}

/**
 * Reusable magnetic wrapper for interactive buttons.
 * - Subtly pulls button (max 8px) toward cursor with natural spring easing
 * - Applies subtle optical counter-movement to inner content
 * - Auto-disables on touch screens and prefers-reduced-motion
 * - Uses direct DOM transform manipulation inside rAF with zero React re-renders
 * - Stops animation loop completely when idle to conserve battery and CPU
 */
export function MagneticButton({
  children,
  className = "",
  strength = 0.25,
  isCta = true,
}: MagneticButtonProps): JSX.Element {
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    if (!finePointer.matches || reducedMotion.matches) {
      return;
    }

    const container = containerRef.current;
    const content = contentRef.current;
    if (!container || !content) return;

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let animId: number | null = null;
    let isHovering = false;

    const maxMove = 8; // Subtle 8px max travel

    const updatePhysics = () => {
      const factor = 0.16; // Smooth spring deceleration
      currentX += (targetX - currentX) * factor;
      currentY += (targetY - currentY) * factor;

      container.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0)`;
      content.style.transform = `translate3d(${(currentX * 0.3).toFixed(2)}px, ${(currentY * 0.3).toFixed(2)}px, 0)`;

      const distance = Math.hypot(targetX - currentX, targetY - currentY);

      if (isHovering || distance > 0.05) {
        animId = requestAnimationFrame(updatePhysics);
      } else {
        container.style.transform = "translate3d(0, 0, 0)";
        content.style.transform = "translate3d(0, 0, 0)";
        currentX = 0;
        currentY = 0;
        animId = null;
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const deltaX = e.clientX - centerX;
      const deltaY = e.clientY - centerY;

      targetX = Math.max(-maxMove, Math.min(maxMove, deltaX * strength));
      targetY = Math.max(-maxMove, Math.min(maxMove, deltaY * strength));

      if (animId === null) {
        animId = requestAnimationFrame(updatePhysics);
      }
    };

    const onMouseEnter = () => {
      isHovering = true;
      if (animId === null) {
        animId = requestAnimationFrame(updatePhysics);
      }
    };

    const onMouseLeave = () => {
      isHovering = false;
      targetX = 0;
      targetY = 0;
      if (animId === null) {
        animId = requestAnimationFrame(updatePhysics);
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        if (animId !== null) {
          cancelAnimationFrame(animId);
          animId = null;
        }
      } else {
        if (animId === null && isHovering) {
          animId = requestAnimationFrame(updatePhysics);
        }
      }
    };

    container.addEventListener("mousemove", onMouseMove);
    container.addEventListener("mouseenter", onMouseEnter);
    container.addEventListener("mouseleave", onMouseLeave);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      container.removeEventListener("mousemove", onMouseMove);
      container.removeEventListener("mouseenter", onMouseEnter);
      container.removeEventListener("mouseleave", onMouseLeave);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (animId !== null) {
        cancelAnimationFrame(animId);
      }
    };
  }, [strength]);

  return (
    <div
      ref={containerRef}
      data-cursor-cta={isCta ? "true" : undefined}
      className={`inline-block will-change-transform ${className}`}
    >
      <div ref={contentRef} className="w-full sm:w-auto will-change-transform">
        {children}
      </div>
    </div>
  );
}
