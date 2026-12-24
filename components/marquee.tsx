import type { JSX } from "react";

const MARQUEE_ITEMS = [
  "BUILD",
  "•",
  "LEARN",
  "•",
  "EXPERIMENT",
  "•",
  "BUILD",
  "•",
  "LEARN",
  "•",
  "EXPERIMENT",
  "•",
  "BUILD",
  "•",
  "LEARN",
  "•",
  "EXPERIMENT",
  "•",
  "BUILD",
  "•",
  "LEARN",
  "•",
  "EXPERIMENT",
  "•",
] as const;

/**
 * Continuous editorial scrolling marquee strip.
 * - Sits as an architectural continuum transition between Selected Work [04] and Journey [05]
 * - Infinite seamless CSS-only transform loop (no JS overhead or scroll listeners)
 * - Subtle technical framing aligning with system grid boundaries
 * - Fully clipped inside viewport with zero horizontal overflow
 * - Pauses automatically when prefers-reduced-motion is active
 */
export function Marquee(): JSX.Element {
  return (
    <aside
      aria-label="Editorial Continuum"
      className="relative w-full overflow-hidden border-t border-[#242424] bg-[#0A0A0A] select-none"
    >
      {/* Top Architectural Continuity Frame */}
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 pt-3 pb-2 font-mono text-[9px] uppercase tracking-[0.25em] text-[#8A8A8A]/50 sm:px-8 sm:text-[10px] lg:px-12">
        <div className="flex items-center gap-2">
          <span className="select-none text-[9px] text-[#242424] sm:text-[10px]">+</span>
          <span>// CONTINUUM TRANSITION</span>
        </div>
        <div className="flex items-center gap-2">
          <span>SECTOR [04 → 05]</span>
          <span className="select-none text-[9px] text-[#242424] sm:text-[10px]">+</span>
        </div>
      </div>

      {/* Marquee Ticker Track */}
      <div className="border-t border-[#242424]/60 py-4 sm:py-5 lg:py-6">
        <div className="flex w-max animate-marquee will-change-transform">
          {/* Track 1 */}
          <div className="flex shrink-0 items-center gap-5 px-3 sm:gap-10 sm:px-5 lg:gap-14 lg:px-7">
            {MARQUEE_ITEMS.map((item, idx) => (
              <span
                key={`track1-${idx}`}
                className={
                  item === "•"
                    ? "text-xs text-[#8A8A8A]/40 sm:text-sm lg:text-base"
                    : "font-mono text-lg font-bold uppercase tracking-[0.2em] text-[#8A8A8A]/35 transition-colors duration-300 hover:text-[#F5F5F5] sm:text-2xl md:text-3xl lg:text-4xl"
                }
              >
                {item}
              </span>
            ))}
          </div>

          {/* Track 2 (Identical mirror for seamless infinite loop) */}
          <div className="flex shrink-0 items-center gap-5 px-3 sm:gap-10 sm:px-5 lg:gap-14 lg:px-7">
            {MARQUEE_ITEMS.map((item, idx) => (
              <span
                key={`track2-${idx}`}
                className={
                  item === "•"
                    ? "text-xs text-[#8A8A8A]/40 sm:text-sm lg:text-base"
                    : "font-mono text-lg font-bold uppercase tracking-[0.2em] text-[#8A8A8A]/35 transition-colors duration-300 hover:text-[#F5F5F5] sm:text-2xl md:text-3xl lg:text-4xl"
                }
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}
