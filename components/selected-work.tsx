import type { JSX } from "react";
import {
  ScrollReveal,
  ScrollRevealGroup,
  ScrollRevealGroupItem,
} from "@/components/scroll-reveal";
import { InteractiveProjectCard } from "@/components/interactive-project-card";

export function SelectedWork(): JSX.Element {
  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="w-full border-t border-[#242424] bg-[#0A0A0A] text-[#F5F5F5] scroll-mt-20"
    >
      <div className="mx-auto flex w-full max-w-7xl flex-col px-6 py-16 sm:px-8 sm:py-22 lg:px-12 lg:py-28">
        {/* Section Header / Meta Indicator */}
        <ScrollReveal>
          <div className="flex items-center justify-between font-mono text-xs uppercase tracking-[0.25em] text-[#8A8A8A] sm:text-sm">
            <span>// SELECTED WORK</span>
            <span className="text-[11px] tracking-[0.2em] sm:text-xs">INDEX [04]</span>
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
              SELECTED WORK
            </p>
          </ScrollReveal>
          <ScrollReveal variant="heading" delay={120}>
            <h2
              id="work-heading"
              className="mt-3 text-3xl font-bold uppercase leading-[1.08] tracking-[-0.03em] text-[#F5F5F5] sm:text-4xl md:text-5xl lg:text-6xl"
            >
              Nothing to show yet.
              <br />
              <span className="text-[#8A8A8A]">That&apos;s about to change.</span>
            </h2>
          </ScrollReveal>
        </div>

        {/* Project 01 Feature Block with Subtle Interactive Pointer Physics */}
        <ScrollReveal delay={150}>
          <InteractiveProjectCard className="border border-[#242424] bg-[#0A0A0A] p-6 transition-colors duration-300 hover:border-[#8A8A8A]/80 hover:bg-[#111111]/40 sm:p-8 md:p-12">
            {/* Top Meta Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#242424] pb-6 font-mono text-xs uppercase tracking-[0.2em]">
              <div className="flex items-center gap-3 text-[#F5F5F5]">
                <span className="font-bold">PROJECT 01</span>
                <span className="text-[#8A8A8A]">//</span>
                <span className="text-[#8A8A8A]">FOUNDATIONAL BUILD</span>
              </div>
              <div
                data-project-indicator
                className="flex items-center gap-2 text-[#8A8A8A] will-change-transform"
              >
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#F5F5F5] opacity-25" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#F5F5F5]" />
                </span>
                <span className="text-[#F5F5F5]">CURRENTLY BUILDING</span>
              </div>
            </div>

            {/* Project Identity & Description */}
            <div className="py-6 sm:py-8 md:py-10">
              <h3
                data-project-title
                className="text-2xl font-bold uppercase tracking-tight text-[#F5F5F5] will-change-transform sm:text-3xl md:text-4xl lg:text-5xl"
              >
                SHRIYANSH / DIGITAL PORTFOLIO
              </h3>
              <p className="mt-4 max-w-3xl text-base font-light leading-relaxed text-[#8A8A8A] sm:text-lg md:text-xl">
                My first project of the B.Tech journey — built to document what I learn, build, and explore from 2025 to 2029.
              </p>
            </div>

            {/* Minimal Abstract Technical Visual Treatment with Scale/Fade Reveal */}
            <ScrollReveal variant="scale" delay={120}>
              <div
                data-project-schematic
                aria-hidden="true"
                className="relative my-4 flex h-24 w-full flex-col justify-between overflow-hidden border border-[#242424] bg-[#0A0A0A] p-3.5 font-mono text-[10px] text-[#8A8A8A] will-change-transform sm:my-6 sm:h-32 sm:p-5 sm:text-xs"
              >
                {/* Subtle background technical grid */}
                <div
                  className="absolute inset-0 opacity-[0.06]"
                  style={{
                    backgroundImage:
                      "linear-gradient(#F5F5F5 1px, transparent 1px), linear-gradient(to right, #F5F5F5 1px, transparent 1px)",
                    backgroundSize: "24px 24px",
                  }}
                />

                <div className="relative flex items-center justify-between uppercase tracking-[0.2em]">
                  <span>SYSTEM // SCHEMATIC</span>
                  <span>BUILD [01]</span>
                </div>

                <div className="relative flex items-center justify-center">
                  <div className="border border-[#242424] bg-[#0A0A0A]/90 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-[#F5F5F5] sm:px-4 sm:py-2 sm:text-xs">
                    PROJECT 01 / DIGITAL PORTFOLIO / CURRENTLY BUILDING
                  </div>
                </div>

                <div className="relative flex items-center justify-between uppercase tracking-[0.2em]">
                  <span>FOUNDATION // 2025—2029</span>
                  <span>STATUS // ACTIVE</span>
                </div>
              </div>
            </ScrollReveal>

            {/* Technical Specs Footer with Subtle Stagger */}
            <ScrollRevealGroup
              baseDelay={140}
              step={60}
              className="grid grid-cols-1 gap-6 border-t border-[#242424] pt-6 font-mono text-xs sm:grid-cols-3"
            >
              <ScrollRevealGroupItem index={0}>
                <p className="uppercase tracking-[0.2em] text-[#8A8A8A]">TIMELINE</p>
                <p className="mt-1 text-[#F5F5F5]">2025 — 2029</p>
              </ScrollRevealGroupItem>
              <ScrollRevealGroupItem index={1}>
                <p className="uppercase tracking-[0.2em] text-[#8A8A8A]">STACK</p>
                <p className="mt-1 text-[#F5F5F5]">NEXT.JS · REACT · TS · TAILWIND</p>
              </ScrollRevealGroupItem>
              <ScrollRevealGroupItem index={2}>
                <p className="uppercase tracking-[0.2em] text-[#8A8A8A]">STATUS</p>
                <p className="mt-1 text-[#F5F5F5]">ACTIVE DEVELOPMENT</p>
              </ScrollRevealGroupItem>
            </ScrollRevealGroup>
          </InteractiveProjectCard>
        </ScrollReveal>

        {/* Intentional Pipeline Cue */}
        <ScrollReveal delay={200}>
          <div className="mt-8 border border-dashed border-[#242424] bg-[#0A0A0A] p-6 transition-colors duration-200 hover:border-[#8A8A8A]/50 sm:p-8 md:p-10">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="max-w-2xl space-y-2">
                <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#8A8A8A]">
                  FUTURE BUILDS // PIPELINE [2025—2029]
                </p>
                <p className="text-sm font-light leading-relaxed text-[#8A8A8A] sm:text-base">
                  Upcoming projects in systems, backend architecture, and modern web applications will be documented here as they are built. No placeholders, no artificial demos.
                </p>
              </div>
              <div className="flex-shrink-0 font-mono text-xs uppercase tracking-[0.2em] text-[#8A8A8A]">
                [ PIPELINE OPEN ]
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
