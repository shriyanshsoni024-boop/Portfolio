"use client";

import type { JSX } from "react";
import { ViewportReveal } from "@/components/ui/viewport-reveal";
import { FOCUS_AREAS, SITE_META } from "@/lib/portfolio-data";

/**
 * Rounded card grid covering the six areas Shriyansh is actively exploring.
 */
export function CurrentlyExploringSection(): JSX.Element {
  return (
    <section
      id="currently-exploring"
      aria-labelledby="currently-exploring-heading"
      className="relative w-full overflow-x-clip border-t border-[#D7E2EA]/10 bg-[#0C0C0C] py-24 text-[#D7E2EA] sm:py-32 lg:py-36 scroll-mt-10"
    >
      <div className="mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-14">
        <ViewportReveal className="mb-14 text-center sm:mb-20">
          <p className="mb-4 text-xs font-medium uppercase tracking-[0.26em] text-[#BBCCD7]/70 sm:text-sm">
            Currently Exploring
          </p>
          <h2
            id="currently-exploring-heading"
            className="text-gradient-steel-x text-[clamp(2.5rem,7.8vw,6.8rem)] font-black uppercase leading-[0.92] tracking-[-0.03em]"
          >
            Currently Exploring
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-base font-light leading-relaxed text-[#D7E2EA]/70 sm:text-lg">
            Curiosity drives the roadmap — these are the topics I&apos;m digging
            deeper into right now.
          </p>
        </ViewportReveal>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {FOCUS_AREAS.map((area, idx) => (
            <ViewportReveal
              key={area.index}
              delay={idx * 0.05}
              yOffset={20}
              className="h-full"
            >
              <article className="group flex h-full flex-col justify-between rounded-[2rem] border border-[#D7E2EA]/14 bg-[#121417] p-7 transition-colors duration-300 hover:border-[#BBCCD7]/35 sm:p-8">
                <div>
                  <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-[0.2em] text-[#D7E2EA]/50">
                    <span className="text-lg font-black tracking-[-0.02em] text-[#D7E2EA]/35">
                      {area.index}
                    </span>
                    <span>Active Focus</span>
                  </div>

                  <h3 className="mt-6 text-xl font-extrabold uppercase tracking-[-0.01em] text-[#D7E2EA] sm:text-2xl">
                    {area.title}
                  </h3>

                  <p className="mt-3 text-sm font-light leading-relaxed text-[#D7E2EA]/75 sm:text-base">
                    {area.exploringNote}
                  </p>
                </div>

                <div className="mt-8 border-t border-[#D7E2EA]/10 pt-4 text-[11px] font-medium uppercase tracking-[0.2em] text-[#BBCCD7]/65">
                  {SITE_META.academicYearLabel}
                </div>
              </article>
            </ViewportReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
