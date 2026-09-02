import type { JSX } from "react";
import {
  ScrollReveal,
  ScrollRevealGroup,
  ScrollRevealGroupItem,
  TimelineSpine,
} from "@/components/scroll-reveal";

interface JourneyMilestone {
  readonly year: string;
  readonly title: string;
  readonly phase: string;
  readonly status: "past" | "current" | "future";
  readonly description: string;
}

const MILESTONES: readonly JourneyMilestone[] = [
  {
    year: "2025",
    title: "FOUNDATION",
    phase: "1ST YEAR",
    status: "past",
    description:
      "Starting the journey. Building fundamentals, exploring technology, and learning how to learn.",
  },
  {
    year: "2026",
    title: "BUILDING",
    phase: "2ND YEAR · CURRENT",
    status: "current",
    description:
      "Turning fundamentals into real projects. Building, experimenting, and developing stronger technical skills.",
  },
  {
    year: "2027",
    title: "EXPLORING",
    phase: "3RD YEAR · FUTURE",
    status: "future",
    description:
      "Going deeper into software development, systems, and areas that genuinely interest me.",
  },
  {
    year: "2028",
    title: "ENGINEERING",
    phase: "4TH YEAR · FUTURE",
    status: "future",
    description:
      "Applying what I've learned to larger, more meaningful engineering problems.",
  },
  {
    year: "2029",
    title: "NEXT CHAPTER",
    phase: "B.TECH COMPLETE · FUTURE",
    status: "future",
    description:
      "Taking the foundation built during these four years into the next stage.",
  },
] as const;

export function Journey(): JSX.Element {
  return (
    <section
      id="journey"
      aria-labelledby="journey-heading"
      className="w-full border-t border-[#242424] bg-[#0A0A0A] text-[#F5F5F5] scroll-mt-20"
    >
      <div className="mx-auto flex w-full max-w-7xl flex-col px-5 py-14 sm:px-8 sm:py-22 lg:px-12 lg:py-28">
        {/* Section Header / Meta Indicator */}
        <ScrollReveal>
          <div className="flex items-center justify-between font-mono text-xs uppercase tracking-[0.25em] text-[#8A8A8A] sm:text-sm">
            <div className="flex items-center gap-2.5">
              <span className="select-none font-mono text-[10px] text-[#242424] sm:text-xs">+</span>
              <span>// JOURNEY</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="text-[11px] tracking-[0.2em] sm:text-xs">INDEX [05]</span>
              <span className="select-none font-mono text-[10px] text-[#242424] sm:text-xs">+</span>
            </div>
          </div>
        </ScrollReveal>

        {/* Animated Editorial Divider */}
        <ScrollReveal variant="divider" delay={100}>
          <div className="my-8 w-full border-t border-[#242424] sm:my-10" />
        </ScrollReveal>

        {/* Section Headline */}
        <div className="mb-12 sm:mb-16 md:mb-20">
          <ScrollReveal delay={80}>
            <p className="font-mono text-xs uppercase tracking-[0.28em] text-[#8A8A8A] sm:text-sm">
              TIMELINE [2025 — 2029]
            </p>
          </ScrollReveal>
          <ScrollReveal variant="heading" delay={120}>
            <h2
              id="journey-heading"
              className="mt-3 text-3xl font-bold uppercase leading-[1.08] tracking-[-0.03em] text-[#F5F5F5] sm:text-4xl md:text-5xl lg:text-6xl"
            >
              FOUR YEARS.
              <br />
              <span className="text-[#8A8A8A]">ONE EVOLVING JOURNEY.</span>
            </h2>
          </ScrollReveal>
        </div>

        {/* Vertical Timeline with Progressive Spine & Staggered Milestones */}
        <ScrollRevealGroup
          baseDelay={100}
          step={85}
          className="relative pl-6 sm:pl-10 md:pl-12 ml-2 sm:ml-4"
        >
          <TimelineSpine />

          <ol className="space-y-10 sm:space-y-14 md:space-y-16">
            {MILESTONES.map((m, idx) => {
              const isCurrent = m.status === "current";
              return (
                <ScrollRevealGroupItem key={m.year} index={idx}>
                  <li className="relative group transition-colors duration-200">
                    {/* Timeline Node on the vertical line */}
                    <div
                      aria-hidden="true"
                      className="absolute -left-6 sm:-left-10 md:-left-12 -translate-x-1/2 top-2 flex items-center justify-center"
                    >
                      {isCurrent ? (
                        <span className="relative flex h-3.5 w-3.5 items-center justify-center">
                          <span className="absolute h-full w-full rounded-full bg-[#F5F5F5] opacity-25 animate-ping" />
                          <span className="relative h-2 w-2 rounded-full bg-[#F5F5F5]" />
                        </span>
                      ) : (
                        <span className="h-2 w-2 rounded-full border border-[#242424] bg-[#0A0A0A] transition-all duration-200 group-hover:border-[#F5F5F5] group-hover:scale-125" />
                      )}
                    </div>

                    {/* Milestone Content Grid */}
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-baseline md:gap-8">
                      {/* Left: Year & Badge */}
                      <div className="flex flex-wrap items-baseline gap-3 md:col-span-5 md:flex-col md:gap-2">
                        <span
                          className={`text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight uppercase leading-none select-none transition-colors duration-200 ${
                            isCurrent
                              ? "text-[#F5F5F5]"
                              : "text-[#8A8A8A]/50 group-hover:text-[#8A8A8A]"
                          }`}
                        >
                          {m.year}
                        </span>
                        <span
                          className={`font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.2em] px-2.5 py-1 transition-colors duration-200 ${
                            isCurrent
                              ? "bg-[#F5F5F5] text-[#0A0A0A] font-semibold"
                              : "border border-[#242424] text-[#8A8A8A] group-hover:border-[#8A8A8A]"
                          }`}
                        >
                          {m.phase}
                        </span>
                      </div>

                      {/* Right: Milestone Title & Narrative */}
                      <div className="space-y-2 md:col-span-7">
                        <h3
                          className={`text-lg sm:text-xl md:text-2xl font-semibold uppercase tracking-tight transition-all duration-200 group-hover:translate-x-1 ${
                            isCurrent
                              ? "text-[#F5F5F5]"
                              : "text-[#F5F5F5]/85 group-hover:text-white"
                          }`}
                        >
                          {m.title}
                        </h3>
                        <p
                          className={`text-sm sm:text-base font-light leading-relaxed max-w-2xl transition-colors duration-200 ${
                            isCurrent
                              ? "text-[#F5F5F5]"
                              : "text-[#8A8A8A] group-hover:text-[#A0A0A0]"
                          }`}
                        >
                          {m.description}
                        </p>
                      </div>
                    </div>
                  </li>
                </ScrollRevealGroupItem>
              );
            })}
          </ol>
        </ScrollRevealGroup>
      </div>
    </section>
  );
}
