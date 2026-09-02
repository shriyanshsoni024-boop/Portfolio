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
      <div className="mx-auto flex w-full max-w-7xl flex-col px-5 py-14 sm:px-8 sm:py-22 lg:px-12 lg:py-28">
        {/* Section Header / Meta Indicator */}
        <ScrollReveal>
          <div className="flex items-center justify-between font-mono text-xs uppercase tracking-[0.25em] text-[#8A8A8A] sm:text-sm">
            <div className="flex items-center gap-2.5">
              <span className="select-none font-mono text-[10px] text-[#242424] sm:text-xs">+</span>
              <span>// SELECTED WORK</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="text-[11px] tracking-[0.2em] sm:text-xs">INDEX [04]</span>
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
              SELECTED WORK
            </p>
          </ScrollReveal>
          <ScrollReveal variant="heading" delay={120}>
            <h2
              id="work-heading"
              className="mt-3 text-2xl font-bold uppercase leading-[1.08] tracking-[-0.03em] text-[#F5F5F5] sm:text-4xl md:text-5xl lg:text-6xl"
            >
              Nothing to show yet.
              <br />
              <span className="text-[#8A8A8A]">That&apos;s about to change.</span>
            </h2>
          </ScrollReveal>
        </div>

        {/* Project 01 Feature Block with Subtle Interactive Pointer Physics */}
        <ScrollReveal delay={150}>
          <InteractiveProjectCard className="group border border-[#242424] bg-[#0A0A0A] p-5 transition-colors duration-300 hover:border-[#8A8A8A]/80 hover:bg-[#111111]/40 sm:p-8 md:p-12">
            {/* Top Meta Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#242424] pb-5 font-mono text-xs uppercase tracking-[0.2em] sm:pb-6">
              <div className="flex items-center gap-2.5 text-[#F5F5F5] sm:gap-3">
                <span className="font-bold">PROJECT 01</span>
                <span className="text-[#8A8A8A]">//</span>
                <span className="text-[#8A8A8A]">FOUNDATIONAL BUILD</span>
              </div>
              <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                <a
                  href="https://github.com/shriyanshsoni024-boop/portfolio"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="View portfolio source code on GitHub (opens in new tab)"
                  className="group/link inline-flex items-center gap-1.5 border border-[#242424] px-2.5 py-1 text-[10px] text-[#8A8A8A] transition-all duration-200 hover:border-[#8A8A8A] hover:bg-[#141414] hover:text-[#F5F5F5] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F5F5F5] sm:text-[11px]"
                >
                  <span>VIEW SYSTEM REPO</span>
                  <span className="transition-transform duration-200 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5">
                    ↗
                  </span>
                </a>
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
            </div>

            {/* Project Identity & Description */}
            <div className="py-6 sm:py-8 md:py-10">
              <h3
                data-project-title
                className="text-xl font-bold uppercase tracking-tight text-[#F5F5F5] will-change-transform break-words sm:text-3xl md:text-4xl lg:text-5xl"
              >
                SHRIYANSH / DIGITAL PORTFOLIO
              </h3>
              <p className="mt-3.5 max-w-3xl text-sm font-light leading-relaxed text-[#8A8A8A] sm:mt-4 sm:text-lg md:text-xl">
                My first project of the B.Tech journey — built to document what I learn, build, and explore from 2025 to 2029.
              </p>
            </div>

            {/* Minimal Abstract Technical Visual Treatment with Scale/Fade Reveal */}
            <ScrollReveal variant="scale" delay={120}>
              <div
                data-project-schematic
                aria-hidden="true"
                className="relative my-4 flex min-h-[112px] w-full flex-col justify-between overflow-hidden border border-[#242424] bg-[#0A0A0A] p-3 font-mono text-[9px] text-[#8A8A8A] transition-colors duration-300 group-hover:border-[#8A8A8A]/50 sm:my-6 sm:min-h-[128px] sm:p-5 sm:text-xs will-change-transform"
              >
                {/* Animated Living Radar Scan Line */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 h-px bg-gradient-to-r from-transparent via-[#F5F5F5]/30 to-transparent animate-radar-scan motion-reduce:hidden"
                />

                {/* Subtle background technical blueprint grid */}
                <div
                  className="absolute inset-0 opacity-[0.06] transition-opacity duration-300 group-hover:opacity-[0.1]"
                  style={{
                    backgroundImage:
                      "linear-gradient(#F5F5F5 1px, transparent 1px), linear-gradient(to right, #F5F5F5 1px, transparent 1px)",
                    backgroundSize: "24px 24px",
                  }}
                />

                {/* Corner Technical Crosshairs */}
                <span className="absolute top-1 left-1.5 select-none font-mono text-[9px] text-[#242424] transition-colors duration-300 group-hover:text-[#8A8A8A]/50">
                  +
                </span>
                <span className="absolute top-1 right-1.5 select-none font-mono text-[9px] text-[#242424] transition-colors duration-300 group-hover:text-[#8A8A8A]/50">
                  +
                </span>
                <span className="absolute bottom-1 left-1.5 select-none font-mono text-[9px] text-[#242424] transition-colors duration-300 group-hover:text-[#8A8A8A]/50">
                  +
                </span>
                <span className="absolute bottom-1 right-1.5 select-none font-mono text-[9px] text-[#242424] transition-colors duration-300 group-hover:text-[#8A8A8A]/50">
                  +
                </span>

                <div className="relative flex items-center justify-between uppercase tracking-[0.16em] sm:tracking-[0.2em]">
                  <div className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#8A8A8A]" />
                    <span>SYSTEM // SCHEMATIC</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <div className="hidden sm:flex items-center gap-1 opacity-40">
                      <span className="h-1.5 w-px bg-[#8A8A8A]" />
                      <span className="h-1 w-px bg-[#8A8A8A]" />
                      <span className="h-1 w-px bg-[#8A8A8A]" />
                      <span className="h-2 w-px bg-[#F5F5F5]" />
                    </div>
                    <span className="transition-colors duration-200 group-hover:text-[#F5F5F5]">
                      BUILD [01]
                    </span>
                  </div>
                </div>

                <div className="relative my-2 flex items-center justify-center sm:my-0">
                  <div className="border border-[#242424] bg-[#0A0A0A]/90 px-2.5 py-1 text-center font-mono text-[9px] uppercase tracking-[0.12em] text-[#F5F5F5] transition-colors duration-300 group-hover:border-[#8A8A8A]/60 sm:px-4 sm:py-2 sm:text-xs sm:tracking-[0.22em]">
                    PROJECT 01 / DIGITAL PORTFOLIO / CURRENTLY BUILDING
                  </div>
                </div>

                <div className="relative flex items-center justify-between uppercase tracking-[0.16em] sm:tracking-[0.2em]">
                  <div className="flex items-center gap-2">
                    <span className="hidden select-none font-mono text-[9px] text-[#242424] sm:inline-block">REF: 01.00</span>
                    <span>FOUNDATION // 2025—2029</span>
                  </div>
                  <span>STATUS // ACTIVE</span>
                </div>
              </div>
            </ScrollReveal>

            {/* Technical Specs Footer with Staggered Information Hierarchy */}
            <ScrollRevealGroup
              baseDelay={140}
              step={60}
              className="grid grid-cols-1 gap-4 border-t border-[#242424] pt-5 font-mono text-xs sm:grid-cols-3 sm:gap-6 sm:pt-6"
            >
              <ScrollRevealGroupItem index={0}>
                <div className="space-y-1">
                  <p className="uppercase tracking-[0.2em] text-[#8A8A8A]">TIMELINE</p>
                  <p className="text-[#F5F5F5]">2025 — 2029</p>
                </div>
              </ScrollRevealGroupItem>
              <ScrollRevealGroupItem index={1}>
                <div className="space-y-1">
                  <p className="uppercase tracking-[0.2em] text-[#8A8A8A]">STACK</p>
                  <p className="text-[#F5F5F5]">NEXT.JS · REACT · TS · TAILWIND</p>
                </div>
              </ScrollRevealGroupItem>
              <ScrollRevealGroupItem index={2}>
                <div className="space-y-1">
                  <p className="uppercase tracking-[0.2em] text-[#8A8A8A]">STATUS</p>
                  <p className="text-[#F5F5F5]">ACTIVE DEVELOPMENT</p>
                </div>
              </ScrollRevealGroupItem>
            </ScrollRevealGroup>
          </InteractiveProjectCard>
        </ScrollReveal>

        {/* Intentional Pipeline Cue */}
        <ScrollReveal delay={200}>
          <div className="mt-6 border border-dashed border-[#242424] bg-[#0A0A0A] p-5 transition-colors duration-200 hover:border-[#8A8A8A]/50 sm:mt-8 sm:p-8 md:p-10">
            <div className="flex flex-col gap-4 sm:gap-6 md:flex-row md:items-center md:justify-between">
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
