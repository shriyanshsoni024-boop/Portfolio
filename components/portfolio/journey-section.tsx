"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from "framer-motion";
import { useRef, type JSX } from "react";
import { ViewportReveal } from "@/components/ui/viewport-reveal";
import { JOURNEY_MILESTONES, SITE_META } from "@/lib/portfolio-data";

/**
 * B.Tech 2025–2029 Journey timeline with a scroll-linked vertical spine
 * highlighting the current academic year clearly.
 */
export function JourneySection(): JSX.Element {
  const timelineRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ["start 0.8", "end 0.55"],
  });

  const spineScaleY = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    restDelta: 0.001,
  });

  return (
    <section
      id="journey"
      aria-labelledby="journey-heading"
      className="relative w-full overflow-x-clip bg-[#0C0C0C] py-24 text-[#D7E2EA] sm:py-32 lg:py-40 scroll-mt-10"
    >
      <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-14">
        <ViewportReveal className="mb-14 text-center sm:mb-20 lg:mb-24">
          <p className="mb-4 text-xs font-medium uppercase tracking-[0.26em] text-[#BBCCD7]/70 sm:text-sm">
            Timeline · {SITE_META.journeyRange}
          </p>
          <h2
            id="journey-heading"
            className="text-gradient-steel-x text-[clamp(3rem,9vw,8rem)] font-black uppercase leading-[0.88] tracking-[-0.03em]"
          >
            Journey
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-base font-light leading-relaxed text-[#D7E2EA]/70 sm:text-lg">
            Four years. One evolving path from fundamentals to real-world
            engineering.
          </p>
        </ViewportReveal>

        <div
          ref={timelineRef}
          className="relative mx-auto max-w-4xl pl-7 sm:pl-12"
        >
          {/* Base track */}
          <div
            aria-hidden="true"
            className="absolute bottom-3 left-2 top-3 w-px bg-[#D7E2EA]/14 sm:left-3"
          />
          {/* Scroll-linked animated progress track */}
          <motion.div
            aria-hidden="true"
            style={
              shouldReduceMotion
                ? { scaleY: 1 }
                : { scaleY: spineScaleY, originY: 0 }
            }
            className="absolute bottom-3 left-2 top-3 w-px bg-gradient-to-b from-[#646973] via-[#BBCCD7] to-[#D7E2EA] sm:left-3"
          />

          <ol className="space-y-8 sm:space-y-10">
            {JOURNEY_MILESTONES.map((milestone, idx) => {
              const isCurrent = milestone.status === "current";
              return (
                <li key={milestone.year} className="relative">
                  {/* Timeline dot */}
                  <span
                    aria-hidden="true"
                    className={`absolute -left-[22px] top-8 flex h-3 w-3 items-center justify-center rounded-full sm:-left-[39px] ${
                      isCurrent
                        ? "bg-[#BBCCD7] shadow-[0_0_0_6px_rgba(187,204,215,0.18)]"
                        : "border border-[#D7E2EA]/35 bg-[#0C0C0C]"
                    }`}
                  />

                  <ViewportReveal delay={idx * 0.05} yOffset={20}>
                    <div
                      className={`rounded-3xl border p-6 transition-colors duration-300 sm:p-8 ${
                        isCurrent
                          ? "border-[#BBCCD7]/40 bg-[#14171B]"
                          : "border-[#D7E2EA]/12 bg-[#101215]/80 hover:border-[#D7E2EA]/25"
                      }`}
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex flex-wrap items-baseline gap-3">
                          <span
                            className={`text-3xl font-black leading-none tracking-[-0.03em] sm:text-5xl ${
                              isCurrent
                                ? "text-[#D7E2EA]"
                                : "text-[#D7E2EA]/45"
                            }`}
                          >
                            {milestone.year}
                          </span>
                          <h3 className="text-xl font-bold uppercase tracking-[-0.01em] text-[#D7E2EA] sm:text-2xl">
                            {milestone.title}
                          </h3>
                        </div>

                        <span
                          className={`w-fit rounded-full px-3.5 py-1 text-[11px] font-medium uppercase tracking-[0.18em] ${
                            isCurrent
                              ? "bg-[#D7E2EA] text-[#0C0C0C]"
                              : "border border-[#D7E2EA]/20 text-[#D7E2EA]/65"
                          }`}
                        >
                          {milestone.phase}
                        </span>
                      </div>

                      <p
                        className={`mt-4 max-w-2xl text-sm font-light leading-relaxed sm:text-base ${
                          isCurrent
                            ? "text-[#D7E2EA]/90"
                            : "text-[#D7E2EA]/65"
                        }`}
                      >
                        {milestone.description}
                      </p>
                    </div>
                  </ViewportReveal>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
