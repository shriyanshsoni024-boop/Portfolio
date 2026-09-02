import type { JSX } from "react";
import {
  ScrollReveal,
  ScrollRevealGroup,
  ScrollRevealGroupItem,
} from "@/components/scroll-reveal";

interface BuildCategory {
  readonly number: string;
  readonly title: string;
  readonly description: string;
}

const BUILD_CATEGORIES: readonly BuildCategory[] = [
  {
    number: "01",
    title: "WEB DEVELOPMENT",
    description:
      "Building responsive and interactive web experiences while learning modern frontend development.",
  },
  {
    number: "02",
    title: "SOFTWARE DEVELOPMENT",
    description:
      "Learning programming fundamentals, problem solving and building practical software projects.",
  },
  {
    number: "03",
    title: "LINUX / SYSTEMS",
    description:
      "Exploring Linux, command-line tools, shell scripting and understanding systems.",
  },
  {
    number: "04",
    title: "APIS & BACKEND",
    description:
      "Learning how applications communicate through APIs and exploring backend concepts.",
  },
  {
    number: "05",
    title: "AI / ML",
    description:
      "Exploring artificial intelligence and machine learning through experiments and future projects.",
  },
  {
    number: "06",
    title: "EXPERIMENTATION",
    description:
      "Trying new technologies, tools and ideas through small experiments and projects.",
  },
] as const;

export function WhatIBuild(): JSX.Element {
  return (
    <section
      id="what-i-build"
      aria-labelledby="what-i-build-heading"
      className="w-full border-t border-[#242424] bg-[#0A0A0A] text-[#F5F5F5] scroll-mt-20"
    >
      <div className="mx-auto flex w-full max-w-7xl flex-col px-5 py-14 sm:px-8 sm:py-22 lg:px-12 lg:py-28">
        {/* Section Header / Meta Indicator */}
        <ScrollReveal>
          <div className="flex items-center justify-between font-mono text-xs uppercase tracking-[0.25em] text-[#8A8A8A] sm:text-sm">
            <div className="flex items-center gap-2.5">
              <span className="select-none font-mono text-[10px] text-[#242424] sm:text-xs">+</span>
              <span>// WHAT I BUILD</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="text-[11px] tracking-[0.2em] sm:text-xs">INDEX [03]</span>
              <span className="select-none font-mono text-[10px] text-[#242424] sm:text-xs">+</span>
            </div>
          </div>
        </ScrollReveal>

        {/* Animated Editorial Divider */}
        <ScrollReveal variant="divider" delay={100}>
          <div className="my-8 w-full border-t border-[#242424] sm:my-10" />
        </ScrollReveal>

        {/* Section Headline */}
        <div className="mb-10 sm:mb-12 md:mb-16">
          <ScrollReveal delay={80}>
            <p className="font-mono text-xs uppercase tracking-[0.28em] text-[#8A8A8A] sm:text-sm">
              AREAS OF FOCUS
            </p>
          </ScrollReveal>
          <ScrollReveal variant="heading" delay={120}>
            <h2
              id="what-i-build-heading"
              className="mt-3 text-3xl font-bold uppercase leading-[1.08] tracking-[-0.03em] text-[#F5F5F5] sm:text-4xl md:text-5xl lg:text-6xl"
            >
              WHAT I BUILD
            </h2>
          </ScrollReveal>
        </div>

        {/* Numbered Editorial List with Parent-Triggered Stagger */}
        <ScrollRevealGroup
          baseDelay={100}
          step={75}
          className="divide-y divide-[#242424] border-y border-[#242424]"
        >
          {BUILD_CATEGORIES.map((item, idx) => (
            <ScrollRevealGroupItem key={item.number} index={idx}>
              <div className="group grid grid-cols-1 gap-3 py-6 transition-colors duration-200 hover:bg-[#121212]/40 sm:py-8 md:grid-cols-12 md:items-baseline md:gap-8 px-2 -mx-2 sm:px-4 sm:-mx-4">
                {/* Number */}
                <div className="font-mono text-xs uppercase tracking-[0.25em] text-[#8A8A8A] transition-transform duration-200 group-hover:translate-x-1 md:col-span-2">
                  <span>{item.number} —</span>
                </div>

                {/* Category Title */}
                <div className="md:col-span-4">
                  <h3 className="text-base font-semibold uppercase tracking-tight text-[#F5F5F5] transition-all duration-200 group-hover:translate-x-1 group-hover:text-white sm:text-lg">
                    {item.title}
                  </h3>
                </div>

                {/* Description */}
                <div className="md:col-span-6">
                  <p className="text-sm font-light leading-relaxed text-[#8A8A8A] transition-colors duration-200 group-hover:text-[#A0A0A0] sm:text-base">
                    {item.description}
                  </p>
                </div>
              </div>
            </ScrollRevealGroupItem>
          ))}
        </ScrollRevealGroup>
      </div>
    </section>
  );
}
