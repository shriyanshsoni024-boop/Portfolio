"use client";

import type { JSX } from "react";
import { SERVICES } from "@/lib/portfolio-data";
import { ViewportReveal } from "@/components/ui/viewport-reveal";

/**
 * Contrasting white rounded-top Services section with centered black heading
 * and staggered editorial list items.
 */
export function ServicesSection(): JSX.Element {
  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="relative z-10 w-full rounded-t-[2.5rem] bg-white pb-28 pt-20 text-[#0C0C0C] sm:rounded-t-[3.5rem] sm:pb-36 sm:pt-28 lg:rounded-t-[4.5rem] lg:pb-44 lg:pt-36 scroll-mt-10"
    >
      <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-14">
        <ViewportReveal className="mb-14 text-center sm:mb-20 lg:mb-24">
          <h2
            id="services-heading"
            className="text-[clamp(3rem,9vw,7.8rem)] font-black uppercase leading-[0.9] tracking-[-0.03em] text-[#0C0C0C]"
          >
            Services
          </h2>
        </ViewportReveal>

        <ol className="flex flex-col border-t border-[#0C0C0C]/15">
          {SERVICES.map((service, idx) => (
            <li
              key={service.index}
              className="border-b border-[#0C0C0C]/15 transition-colors duration-300 hover:bg-[#0C0C0C]/[0.025]"
            >
              <ViewportReveal delay={idx * 0.06} yOffset={22}>
                <div className="grid grid-cols-1 items-baseline gap-3 py-8 sm:grid-cols-12 sm:gap-6 sm:py-10 lg:py-12">
                  <span className="text-3xl font-black tracking-[-0.03em] text-[#0C0C0C]/30 sm:col-span-2 sm:text-4xl lg:text-6xl">
                    {service.index}
                  </span>

                  <h3 className="text-2xl font-extrabold uppercase tracking-[-0.02em] text-[#0C0C0C] sm:col-span-4 sm:text-3xl lg:text-4xl">
                    {service.name}
                  </h3>

                  <p className="text-base font-light leading-relaxed text-[#0C0C0C]/75 sm:col-span-6 sm:text-lg lg:text-xl">
                    {service.description}
                  </p>
                </div>
              </ViewportReveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
