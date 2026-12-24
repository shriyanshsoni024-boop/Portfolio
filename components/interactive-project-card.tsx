"use client";

import React, { useEffect, useRef, type ReactNode, type JSX } from "react";

interface InteractiveProjectCardProps {
  readonly children: ReactNode;
  readonly className?: string;
}

/**
 * Sophisticated interactive case-study card wrapper for Selected Work Project 01.
 * - Blueprint inspection mode: live CSS custom properties & direct DOM telemetry
 * - Restrained 3D micro-tilt (max ~1.2deg) and pointer translation (max 3px)
 * - Dynamic specular spotlight following pointer smoothly
 * - Multi-layered optical depth: title shifts forward, schematic counter-parallax
 * - Interactive technical markers respond dynamically without React re-renders
 * - Full keyboard accessibility via focusin / focusout states
 * - Auto-disabled on touch screens and prefers-reduced-motion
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
    let isFocused = false;

    // Cache inner target elements
    const titleEl = card.querySelector<HTMLElement>("[data-project-title]");
    const schematicEl = card.querySelector<HTMLElement>("[data-project-schematic]");
    const indicatorEl = card.querySelector<HTMLElement>("[data-project-indicator]");
    const telemetryXEl = card.querySelector<HTMLElement>("[data-telemetry-x]");
    const telemetryYEl = card.querySelector<HTMLElement>("[data-telemetry-y]");
    const telemetryStatusEl = card.querySelector<HTMLElement>("[data-telemetry-status]");

    const updatePhysics = () => {
      const factor = 0.12; // Smooth spring deceleration
      currentX += (targetX - currentX) * factor;
      currentY += (targetY - currentY) * factor;

      // Micro tilt + translation
      const rotateX = (-currentY * 0.22).toFixed(2);
      const rotateY = (currentX * 0.22).toFixed(2);
      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0)`;

      if (titleEl) {
        titleEl.style.transform = `translate3d(${(currentX * 0.6).toFixed(2)}px, ${(currentY * 0.6).toFixed(2)}px, 0)`;
      }

      if (schematicEl) {
        schematicEl.style.transform = `translate3d(${(-currentX * 0.7).toFixed(2)}px, ${(-currentY * 0.7).toFixed(2)}px, 0)`;
      }

      if (indicatorEl) {
        indicatorEl.style.transform = `translate3d(${(currentX * 0.4).toFixed(2)}px, ${(currentY * 0.4).toFixed(2)}px, 0)`;
      }

      const distance = Math.hypot(targetX - currentX, targetY - currentY);

      if (isHovering || distance > 0.04) {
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
      const localX = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
      const localY = Math.max(0, Math.min(rect.height, e.clientY - rect.top));

      // Update CSS variables on card for declarative styles & crosshairs
      card.style.setProperty("--mouse-x", `${localX.toFixed(1)}px`);
      card.style.setProperty("--mouse-y", `${localY.toFixed(1)}px`);

      const normX = ((localX / rect.width) - 0.5) * 2;
      const normY = ((localY / rect.height) - 0.5) * 2;
      card.style.setProperty("--mouse-norm-x", normX.toFixed(3));
      card.style.setProperty("--mouse-norm-y", normY.toFixed(3));

      // Direct telemetry coordinates stream without React re-renders
      if (telemetryXEl) {
        telemetryXEl.textContent = String(Math.round(localX)).padStart(3, "0");
      }
      if (telemetryYEl) {
        telemetryYEl.textContent = String(Math.round(localY)).padStart(3, "0");
      }

      targetX = Math.max(-3.5, Math.min(3.5, normX * 3.5));
      targetY = Math.max(-3.5, Math.min(3.5, normY * 3.5));

      if (animId === null) {
        animId = requestAnimationFrame(updatePhysics);
      }
    };

    const onMouseEnter = () => {
      isHovering = true;
      card.setAttribute("data-inspecting", "true");
      if (spotlight) {
        spotlight.style.opacity = "1";
      }
      if (telemetryStatusEl) {
        telemetryStatusEl.textContent = "INSPECTING // LIVE";
      }
      if (animId === null) {
        animId = requestAnimationFrame(updatePhysics);
      }
    };

    const onMouseLeave = () => {
      isHovering = false;
      if (!isFocused) {
        card.removeAttribute("data-inspecting");
      }
      targetX = 0;
      targetY = 0;
      if (spotlight && !isFocused) {
        spotlight.style.opacity = "0";
      }
      if (telemetryXEl) telemetryXEl.textContent = "000";
      if (telemetryYEl) telemetryYEl.textContent = "000";
      if (telemetryStatusEl && !isFocused) {
        telemetryStatusEl.textContent = "STANDBY // READY";
      }
      if (animId === null) {
        animId = requestAnimationFrame(updatePhysics);
      }
    };

    const onFocusIn = () => {
      isFocused = true;
      card.setAttribute("data-inspecting", "true");
      if (spotlight) {
        spotlight.style.setProperty("--mouse-x", "50%");
        spotlight.style.setProperty("--mouse-y", "50%");
        spotlight.style.opacity = "0.7";
      }
      if (telemetryStatusEl) {
        telemetryStatusEl.textContent = "FOCUS // INSPECT";
      }
    };

    const onFocusOut = (e: FocusEvent) => {
      // Check if focus moved to an element outside the card
      if (!card.contains(e.relatedTarget as Node | null)) {
        isFocused = false;
        if (!isHovering) {
          card.removeAttribute("data-inspecting");
          if (spotlight) spotlight.style.opacity = "0";
          if (telemetryStatusEl) telemetryStatusEl.textContent = "STANDBY // READY";
        }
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
    card.addEventListener("focusin", onFocusIn);
    card.addEventListener("focusout", onFocusOut);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      card.removeEventListener("mousemove", onMouseMove);
      card.removeEventListener("mouseenter", onMouseEnter);
      card.removeEventListener("mouseleave", onMouseLeave);
      card.removeEventListener("focusin", onFocusIn);
      card.removeEventListener("focusout", onFocusOut);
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
            "radial-gradient(450px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(245, 245, 245, 0.05), transparent 70%)",
        }}
      />
      {children}
    </div>
  );
}
