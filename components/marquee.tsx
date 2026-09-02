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
 * - Sits as a transition between Selected Work and Journey
 * - Infinite seamless CSS-only transform loop (no JS overhead or scroll listeners)
 * - Large monochrome editorial typography
 * - Fully clipped inside viewport with zero horizontal overflow
 * - Generous item repetition guarantees seamless continuity across any display up to 4K
 * - Pauses automatically when prefers-reduced-motion is active
 */
export function Marquee(): JSX.Element {
  return (
    <div
      aria-hidden="true"
      className="relative w-full overflow-hidden border-y border-[#242424] bg-[#0A0A0A] py-4.5 select-none sm:py-6 lg:py-7"
    >
      <div className="flex w-max animate-marquee will-change-transform">
        {/* Track 1 */}
        <div className="flex shrink-0 items-center gap-5 px-3 sm:gap-10 sm:px-5 lg:gap-14 lg:px-7">
          {MARQUEE_ITEMS.map((item, idx) => (
            <span
              key={`track1-${idx}`}
              className={
                item === "•"
                  ? "text-xs text-[#8A8A8A]/40 sm:text-sm lg:text-base"
                  : "font-mono text-lg font-bold uppercase tracking-[0.2em] text-[#8A8A8A]/30 sm:text-2xl md:text-3xl lg:text-4xl"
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
                  : "font-mono text-lg font-bold uppercase tracking-[0.2em] text-[#8A8A8A]/30 sm:text-2xl md:text-3xl lg:text-4xl"
              }
            >
              {item}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
