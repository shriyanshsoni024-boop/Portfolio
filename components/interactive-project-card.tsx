"use client";

import React, { useEffect, useRef, type ReactNode, type JSX } from "react";

interface InteractiveProjectCardProps {
  readonly children: ReactNode;
  readonly className?: string;
}

/**
 * Sophisticated interactive case-study card wrapper for Selected Work Project 01.
 * - Restrained 3D micro-tilt (max ~1.2deg) and pointer translation (max 4px)
 * - Dynamic specular spotlight that follows pointer smoothly
 * - Multi-layered optical depth: title shifts forward, schematic counter-parallax
 * - Interactive indicator responds subtly to cursor proximity
 * - Auto-disabled on touch screens and prefers-reduced-motion
 * - Uses direct DOM transform & CSS variable updates inside rAF (0 React re-renders)
 * - Automatically halts animation loop when settled to preserve battery and CPU
 */
export function InteractiveProjectCard({
  children,
  className = "",
}: InteractiveProjectCardProps): JSX.Element {
  const cardRef = useRef<HTMLDivElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    if (!finePointer.matches || reducedMotion.matches) {
      return;
    }

    const card = cardRef.current;
    const spotlight = spotlightRef.current;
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

      // Micro tilt + translation
      const rotateX = (-currentY * 0.25).toFixed(2);
      const rotateY = (currentX * 0.25).toFixed(2);
      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0)`;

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
        card.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0)";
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
      const localX = e.clientX - rect.left;
      const localY = e.clientY - rect.top;

      // Update spotlight position
      if (spotlight) {
        spotlight.style.setProperty("--mouse-x", `${localX}px`);
        spotlight.style.setProperty("--mouse-y", `${localY}px`);
      }

      const normalizedX = (localX / rect.width - 0.5) * 2;
      const normalizedY = (localY / rect.height - 0.5) * 2;

      targetX = Math.max(-4, Math.min(4, normalizedX * 4));
      targetY = Math.max(-4, Math.min(4, normalizedY * 4));

      if (animId === null) {
        animId = requestAnimationFrame(updatePhysics);
      }
    };

    const onMouseEnter = () => {
      isHovering = true;
      if (spotlight) {
        spotlight.style.opacity = "1";
      }
      if (animId === null) {
        animId = requestAnimationFrame(updatePhysics);
      }
    };

    const onMouseLeave = () => {
      isHovering = false;
      targetX = 0;
      targetY = 0;
      if (spotlight) {
        spotlight.style.opacity = "0";
      }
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

    card.addEventListener("mousemove", onMouseMove, { passive: true });
    card.addEventListener("mouseenter", onMouseEnter);
    card.addEventListener("mouseleave", onMouseLeave);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      card.removeEventListener("mousemove", onMouseMove);
      card.removeEventListener("mouseenter", onMouseEnter);
      card.removeEventListener("mouseleave", onMouseLeave);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (animId !== null) cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <div
      ref={cardRef}
      data-cursor-project="true"
      className={`relative overflow-hidden will-change-transform ${className}`}
    >
      {/* Subtle Specular Spotlight Overlay */}
      <div
        ref={spotlightRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300 motion-reduce:hidden"
        style={{
          background:
            "radial-gradient(450px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(245, 245, 245, 0.04), transparent 70%)",
        }}
      />
      {children}
    </div>
  );
}
