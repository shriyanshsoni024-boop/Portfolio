"use client";

import { useEffect, useRef, useState, type JSX } from "react";

/**
 * Premium, minimal custom cursor for desktop pointers.
 * - Solid inner dot for precision targeting
 * - Subtle trailing outer ring with smooth lerp interpolation
 * - Automatically disabled on touch devices and prefers-reduced-motion
 * - Uses direct DOM transform updates inside requestAnimationFrame to prevent React re-renders
 * - pointer-events: none ensures zero interference with clicking or interactions
 */
export function CustomCursor(): JSX.Element | null {
  const [isEnabled, setIsEnabled] = useState(false);
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Check desktop fine pointer & reduced motion preference
    const finePointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    if (!finePointerQuery.matches || reducedMotionQuery.matches) {
      return;
    }

    setIsEnabled(true);

    const root = document.documentElement;
    root.classList.add("has-custom-cursor");

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let isVisible = false;
    let isHovered = false;
    let isCta = false;
    let animId: number | null = null;

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      if (!isVisible) {
        isVisible = true;
        ringX = mouseX;
        ringY = mouseY;
        if (dotRef.current) dotRef.current.style.opacity = "1";
        if (ringRef.current) ringRef.current.style.opacity = "1";
      }

      // Check hover state on interactive targets
      const target = e.target as HTMLElement | null;
      if (target) {
        const ctaElement = target.closest("[data-cursor-cta]");
        const projectElement = target.closest("[data-cursor-project]");
        const linkElement = target.closest(
          'a, button, [role="button"], input, textarea, select'
        );

        const nextIsCta = !!ctaElement;
        const nextIsProject = !nextIsCta && !!projectElement;
        const nextIsHovered = !nextIsCta && !nextIsProject && !!linkElement;

        if (
          nextIsCta !== isCta ||
          nextIsProject !== isProject ||
          nextIsHovered !== isHovered
        ) {
          isCta = nextIsCta;
          isProject = nextIsProject;
          isHovered = nextIsHovered;
          updateCursorState(isCta, isProject, isHovered);
        }
      }
    };

    let isProject = false;

    const updateCursorState = (
      cta: boolean,
      project: boolean,
      hovered: boolean
    ) => {
      const ring = ringRef.current;
      const dot = dotRef.current;
      if (!ring || !dot) return;

      if (cta) {
        // Stronger, expansive interaction for Hero CTAs
        ring.style.width = "54px";
        ring.style.height = "54px";
        ring.style.borderColor = "rgba(245, 245, 245, 0.65)";
        ring.style.backgroundColor = "rgba(245, 245, 245, 0.08)";
        dot.style.transform = "translate(-50%, -50%) scale(1.4)";
      } else if (project) {
        // Technical inspection ring for Selected Work case study
        ring.style.width = "46px";
        ring.style.height = "46px";
        ring.style.borderColor = "rgba(245, 245, 245, 0.5)";
        ring.style.backgroundColor = "rgba(245, 245, 245, 0.03)";
        dot.style.transform = "translate(-50%, -50%) scale(0.9)";
      } else if (hovered) {
        // Subtle expansion for navigation and regular links
        ring.style.width = "40px";
        ring.style.height = "40px";
        ring.style.borderColor = "rgba(245, 245, 245, 0.45)";
        ring.style.backgroundColor = "rgba(245, 245, 245, 0.04)";
        dot.style.transform = "translate(-50%, -50%) scale(1.1)";
      } else {
        // Default minimal state
        ring.style.width = "28px";
        ring.style.height = "28px";
        ring.style.borderColor = "rgba(138, 138, 138, 0.4)";
        ring.style.backgroundColor = "transparent";
        dot.style.transform = "translate(-50%, -50%) scale(1)";
      }
    };

    const onMouseLeave = () => {
      isVisible = false;
      if (dotRef.current) dotRef.current.style.opacity = "0";
      if (ringRef.current) ringRef.current.style.opacity = "0";
    };

    const onMouseEnter = () => {
      isVisible = true;
      if (dotRef.current) dotRef.current.style.opacity = "1";
      if (ringRef.current) ringRef.current.style.opacity = "1";
    };

    let isMouseDown = false;

    const onMouseDown = () => {
      isMouseDown = true;
    };

    const onMouseUp = () => {
      isMouseDown = false;
    };

    const loop = () => {
      if (isVisible) {
        // Smooth lerp for outer ring lag
        ringX += (mouseX - ringX) * 0.18;
        ringY += (mouseY - ringY) * 0.18;

        const baseDotScale = isCta ? 1.4 : isProject ? 0.9 : isHovered ? 1.1 : 1;
        const dotScale = isMouseDown ? baseDotScale * 0.75 : baseDotScale;
        const ringScale = isMouseDown ? 0.88 : 1;

        if (dotRef.current) {
          dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%) scale(${dotScale})`;
        }

        if (ringRef.current) {
          ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%) scale(${ringScale})`;
        }
      }

      animId = requestAnimationFrame(loop);
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        if (animId !== null) {
          cancelAnimationFrame(animId);
          animId = null;
        }
      } else {
        if (animId === null && isVisible) {
          animId = requestAnimationFrame(loop);
        }
      }
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("mousedown", onMouseDown, { passive: true });
    window.addEventListener("mouseup", onMouseUp, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);
    document.addEventListener("mouseenter", onMouseEnter);
    document.addEventListener("visibilitychange", onVisibilityChange);
    animId = requestAnimationFrame(loop);

    return () => {
      root.classList.remove("has-custom-cursor");
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
      document.removeEventListener("mouseleave", onMouseLeave);
      document.removeEventListener("mouseenter", onMouseEnter);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (animId !== null) cancelAnimationFrame(animId);
    };
  }, []);

  if (!isEnabled) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden select-none"
    >
      {/* Outer Follower Ring */}
      <div
        ref={ringRef}
        style={{
          width: "28px",
          height: "28px",
          opacity: 0,
          borderColor: "rgba(138, 138, 138, 0.4)",
        }}
        className="pointer-events-none fixed left-0 top-0 rounded-full border will-change-transform transition-[width,height,border-color,background-color] duration-200 ease-out"
      />

      {/* Inner Precision Dot */}
      <div
        ref={dotRef}
        style={{
          width: "5px",
          height: "5px",
          opacity: 0,
        }}
        className="pointer-events-none fixed left-0 top-0 rounded-full bg-[#F5F5F5] will-change-transform transition-transform duration-150 ease-out"
      />
    </div>
  );
}
