"use client";

import React, { useEffect, useRef, type ReactNode, type JSX } from "react";

interface InteractiveProjectCardProps {
  readonly children: ReactNode;
  readonly className?: string;
}

/**
 * Interactive case-study card wrapper for Selected Work Project 01.
 * - Subtly translates card container (max 4px) toward desktop pointer
 * - Applies 2–3px offset to title and subtle counter-parallax to schematic
 * - Gently shifts the active indicator beacon
 * - Auto-disabled on touch devices and prefers-reduced-motion
 * - Uses direct DOM transform updates inside requestAnimationFrame with 0 React re-renders
 * - Automatically halts animation loop when idle
 */
export function InteractiveProjectCard({
  children,
  className = "",
}: InteractiveProjectCardProps): JSX.Element {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    if (!finePointer.matches || reducedMotion.matches) {
      return;
    }

    const card = cardRef.current;
    if (!card) return;

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let animId: number | null = null;
    let isHovering = false;

    // Cache inner target elements
    const titleEl = card.querySelector<HTMLElement>("[data-project-title]");
    const schematicEl = card.querySelector<HTMLElement>("[data-project-schematic]");
    const indicatorEl = card.querySelector<HTMLElement>("[data-project-indicator]");

    const updatePhysics = () => {
      const factor = 0.12; // Smooth spring deceleration
      currentX += (targetX - currentX) * factor;
      currentY += (targetY - currentY) * factor;

      card.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0)`;

      if (titleEl) {
        titleEl.style.transform = `translate3d(${(currentX * 0.75).toFixed(2)}px, ${(currentY * 0.75).toFixed(2)}px, 0)`;
      }

      if (schematicEl) {
        schematicEl.style.transform = `translate3d(${(-currentX * 0.85).toFixed(2)}px, ${(-currentY * 0.85).toFixed(2)}px, 0)`;
      }

      if (indicatorEl) {
        indicatorEl.style.transform = `translate3d(${(currentX * 0.5).toFixed(2)}px, ${(currentY * 0.5).toFixed(2)}px, 0)`;
      }

      const distance = Math.hypot(targetX - currentX, targetY - currentY);

      if (isHovering || distance > 0.05) {
        animId = requestAnimationFrame(updatePhysics);
      } else {
        card.style.transform = "translate3d(0, 0, 0)";
        if (titleEl) titleEl.style.transform = "translate3d(0, 0, 0)";
        if (schematicEl) schematicEl.style.transform = "translate3d(0, 0, 0)";
        if (indicatorEl) indicatorEl.style.transform = "translate3d(0, 0, 0)";
        currentX = 0;
        currentY = 0;
        animId = null;
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      const rect = card.getBoundingClientRect();
      const normalizedX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const normalizedY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

      targetX = Math.max(-4, Math.min(4, normalizedX * 4));
      targetY = Math.max(-4, Math.min(4, normalizedY * 4));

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

    card.addEventListener("mousemove", onMouseMove, { passive: true });
    card.addEventListener("mouseenter", onMouseEnter);
    card.addEventListener("mouseleave", onMouseLeave);

    return () => {
      card.removeEventListener("mousemove", onMouseMove);
      card.removeEventListener("mouseenter", onMouseEnter);
      card.removeEventListener("mouseleave", onMouseLeave);
      if (animId !== null) cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <div ref={cardRef} className={`will-change-transform ${className}`}>
      {children}
    </div>
  );
}
