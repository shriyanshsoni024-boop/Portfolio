"use client";

import { useEffect, useState, type JSX } from "react";

/**
 * Minimal editorial intro transition.
 * - Displays "01 // SHRIYANSH" with a fast, refined hairline progress trace
 * - Total duration: ~650ms, then fades out smoothly in 200ms
 * - Unmounts completely from DOM after ~850ms
 * - Skips immediately if sessionStorage flag is present or prefers-reduced-motion is enabled
 * - Completely non-blocking and lightweight
 */
export function PageLoader(): JSX.Element | null {
  const [stage, setStage] = useState<"active" | "fading" | "done">("active");

  useEffect(() => {
    // Check reduced motion
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hasLoaded = sessionStorage.getItem("portfolio_intro_shown");

    if (reducedMotion || hasLoaded) {
      setStage("done");
      return;
    }

    // Step 1: Start fade out after 600ms
    const fadeTimer = setTimeout(() => {
      setStage("fading");
      sessionStorage.setItem("portfolio_intro_shown", "true");
    }, 600);

    // Step 2: Fully remove from DOM after 850ms
    const removeTimer = setTimeout(() => {
      setStage("done");
    }, 850);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(removeTimer);
    };
  }, []);

  if (stage === "done") {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[99999] flex flex-col items-center justify-center bg-[#0A0A0A] transition-opacity duration-250 ease-out select-none pointer-events-none ${
        stage === "fading" ? "opacity-0" : "opacity-100"
      }`}
    >
      <div className="flex flex-col items-center gap-3">
        {/* Editorial Brand Label */}
        <div className="flex items-center gap-3 font-mono text-xs font-semibold uppercase tracking-[0.3em] text-[#F5F5F5] sm:text-sm">
          <span className="text-[#8A8A8A]">01 //</span>
          <span>SHRIYANSH</span>
        </div>

        {/* Minimal Hairline Progress Indicator */}
        <div className="h-[1px] w-28 overflow-hidden bg-[#242424]">
          <div className="h-full w-full origin-left animate-[pageLoaderProgress_0.6s_cubic-bezier(0.16,1,0.3,1)_forwards] bg-[#F5F5F5]" />
        </div>
      </div>
    </div>
  );
}
