import type { JSX } from "react";

const WORDS = [
  "I BUILD",
  "•",
  "I LEARN",
  "•",
  "I EXPERIMENT",
  "•",
  "I BUILD",
  "•",
  "I LEARN",
  "•",
  "I EXPERIMENT",
  "•",
] as const;

/**
 * Restrained editorial tagline strip linking Selected Work and Journey.
 * Pauses automatically when prefers-reduced-motion is enabled.
 */
export function TaglineMarqueeSection(): JSX.Element {
  return (
    <aside
      aria-label="Personal motto"
      className="relative w-full overflow-x-clip border-y border-[#D7E2EA]/12 bg-[#0C0C0C] py-6 select-none sm:py-8"
    >
      <div className="flex w-max animate-marquee-loop will-change-transform">
        {[0, 1].map((track) => (
          <div
            key={track}
            aria-hidden={track === 1}
            className="flex shrink-0 items-center gap-8 px-4 sm:gap-12 sm:px-6"
          >
            {WORDS.map((word, idx) => (
              <span
                key={`${track}-${idx}`}
                className={
                  word === "•"
                    ? "text-base text-[#646973] sm:text-xl"
                    : "text-2xl font-black uppercase tracking-[0.06em] text-[#D7E2EA]/25 sm:text-4xl lg:text-5xl"
                }
              >
                {word}
              </span>
            ))}
          </div>
        ))}
      </div>
    </aside>
  );
}
