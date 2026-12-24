"use client";

import React, { useEffect, useRef, useState, type JSX } from "react";

interface SectionConnectorProps {
  readonly fromIndex: string;
  readonly toIndex: string;
  readonly fromLabel?: string;
  readonly toLabel?: string;
  readonly className?: string;
}

/**
 * Architectural connector node between portfolio sectors.
 * - Subtle technical transition spine (1px hairline) with intersection crosshair junction
 * - Low-opacity monospace sequence tag: [ FROM → TO ]
 * - Scroll-activated via native IntersectionObserver (runs once, then disconnects)
 * - Strict prefers-reduced-motion fallback
 * - Guaranteed zero horizontal overflow on all viewports (320px+)
 */
export function SectionConnector({
  fromIndex,
  toIndex,
  fromLabel,
  toLabel,
  className = "",
}: SectionConnectorProps): JSX.Element {
  const [isVisible, setIsVisible] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      {
        threshold: 0.1,
        rootMargin: "0px 0px -10px 0px",
      }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`relative w-full bg-[#0A0A0A] select-none py-2.5 sm:py-3.5 ${className}`}
    >
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
        {/* Left Boundary Crosshair Pin */}
        <div className="flex items-center gap-2 font-mono text-[9px] text-[#242424] transition-colors duration-500 sm:text-[10px]">
          <span className={isVisible ? "text-[#8A8A8A]/60" : "text-[#242424]"}>+</span>
          <span className="hidden sm:inline-block text-[8px] tracking-[0.25em] text-[#8A8A8A]/35">
            SECTOR // {fromIndex}
          </span>
        </div>

        {/* Center Architectural Connector Node */}
        <div className="relative flex flex-col items-center justify-center">
          {/* Upper Hairline Spine */}
          <div
            className={`h-2.5 w-px bg-gradient-to-b from-transparent to-[#8A8A8A]/30 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] origin-top ${
              isVisible ? "scale-y-100 opacity-100" : "scale-y-0 opacity-0"
            }`}
          />

          {/* Sequence Node Pill */}
          <div
            className={`flex items-center gap-2 border bg-[#0A0A0A] px-2.5 py-0.5 font-mono text-[8px] sm:text-[9px] uppercase tracking-[0.25em] transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              isVisible
                ? "border-[#8A8A8A]/40 text-[#8A8A8A]"
                : "border-[#242424] text-[#8A8A8A]/30"
            }`}
          >
            <span
              className={`h-1 w-1 rounded-full transition-colors duration-700 ${
                isVisible ? "bg-[#F5F5F5]" : "bg-[#8A8A8A]/40"
              }`}
            />
            <span>LINK</span>
            <span className="text-[#8A8A8A]/40">//</span>
            <span className="text-[#F5F5F5]/90">[{fromIndex}</span>
            <span className="text-[#8A8A8A]/40">→</span>
            <span className="text-[#F5F5F5]/90">{toIndex}]</span>
            {fromLabel && toLabel ? (
              <span className="hidden md:inline-block text-[#8A8A8A]/40">
                {fromLabel} · {toLabel}
              </span>
            ) : null}
          </div>

          {/* Lower Hairline Spine */}
          <div
            className={`h-2.5 w-px bg-gradient-to-b from-[#8A8A8A]/30 to-transparent transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] origin-bottom ${
              isVisible ? "scale-y-100 opacity-100" : "scale-y-0 opacity-0"
            }`}
          />
        </div>

        {/* Right Boundary Crosshair Pin */}
        <div className="flex items-center gap-2 font-mono text-[9px] text-[#242424] transition-colors duration-500 sm:text-[10px]">
          <span className="hidden sm:inline-block text-[8px] tracking-[0.25em] text-[#8A8A8A]/35">
            SECTOR // {toIndex}
          </span>
          <span className={isVisible ? "text-[#8A8A8A]/60" : "text-[#242424]"}>+</span>
        </div>
      </div>
    </div>
  );
}
