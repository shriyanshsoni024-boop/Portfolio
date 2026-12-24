"use client";

import { useState, type JSX } from "react";
import {
  ScrollReveal,
  ScrollRevealGroup,
  ScrollRevealGroupItem,
} from "@/components/scroll-reveal";
import { InteractiveProjectCard } from "@/components/interactive-project-card";

export function SelectedWork(): JSX.Element {
  const [isTelemetryExpanded, setIsTelemetryExpanded] = useState(false);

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

        {/* Project 01 Feature Block with Interactive Technical Blueprint */}
        <ScrollReveal delay={150}>
          <InteractiveProjectCard className="group relative border border-[#242424] bg-[#0A0A0A] p-4 transition-all duration-300 hover:border-[#8A8A8A]/90 hover:bg-[#111111]/30 focus-within:border-[#8A8A8A]/90 focus-within:bg-[#111111]/30 sm:p-8 md:p-12">
            {/* Top Meta Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#242424] pb-4 font-mono text-xs uppercase tracking-[0.2em] sm:pb-6">
              <div className="flex items-center gap-2.5 text-[#F5F5F5] sm:gap-3">
                <span className="font-bold">PROJECT 01</span>
                <span className="text-[#8A8A8A]">//</span>
                <span className="text-[#8A8A8A]">FOUNDATIONAL BUILD</span>
              </div>
              <div className="flex flex-wrap items-center gap-3 sm:gap-6">
                {/* Refined Repository CTA Button */}
                <a
                  href="https://github.com/shriyanshsoni024-boop/portfolio"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="View portfolio source code on GitHub (opens in new tab)"
                  className="group/link relative inline-flex items-center gap-1.5 border border-[#242424] bg-[#0A0A0A] px-3 py-1 text-[10px] text-[#8A8A8A] transition-all duration-200 hover:border-[#8A8A8A] hover:bg-[#161616] hover:text-[#F5F5F5] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F5F5F5] focus-visible:border-[#F5F5F5] focus-visible:bg-[#161616] focus-visible:text-[#F5F5F5] sm:text-[11px]"
                >
                  <span>VIEW SYSTEM REPO</span>
                  <span className="inline-block transition-transform duration-200 ease-out group-hover/link:translate-x-1 group-hover/link:-translate-y-1 group-focus-visible/link:translate-x-1 group-focus-visible/link:-translate-y-1">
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

            {/* Interactive System Blueprint Schematic */}
            <ScrollReveal variant="scale" delay={120}>
              <div
                data-project-schematic
                aria-label="Interactive technical blueprint schematic"
                className="relative my-4 flex min-h-[140px] w-full flex-col justify-between overflow-hidden border border-[#242424] bg-[#0A0A0A] p-3.5 font-mono text-[9px] text-[#8A8A8A] transition-colors duration-300 group-hover:border-[#8A8A8A]/60 group-focus-within:border-[#8A8A8A]/60 sm:my-6 sm:min-h-[160px] sm:p-5 sm:text-xs will-change-transform"
              >
                {/* Top Blueprint Ruler Graduation Ticks */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 hidden h-3 items-center justify-between border-b border-[#242424]/60 px-3 opacity-40 select-none sm:flex"
                >
                  <span className="text-[8px] text-[#8A8A8A]">00</span>
                  <div className="flex flex-1 items-center justify-around px-2 opacity-50">
                    <span className="h-1 w-px bg-[#8A8A8A]" />
                    <span className="h-0.5 w-px bg-[#8A8A8A]" />
                    <span className="h-1.5 w-px bg-[#F5F5F5]" />
                    <span className="h-0.5 w-px bg-[#8A8A8A]" />
                    <span className="h-1 w-px bg-[#8A8A8A]" />
                    <span className="h-0.5 w-px bg-[#8A8A8A]" />
                    <span className="h-1.5 w-px bg-[#F5F5F5]" />
                    <span className="h-0.5 w-px bg-[#8A8A8A]" />
                  </div>
                  <span className="text-[8px] text-[#8A8A8A]">100</span>
                </div>

                {/* Animated Precision Radar Scan Line */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 h-px bg-gradient-to-r from-transparent via-[#F5F5F5]/40 to-transparent animate-radar-scan motion-reduce:hidden"
                />

                {/* Subtle Multi-Layered Technical Blueprint Grid with Pointer Counter-Parallax */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-[0.06] transition-opacity duration-300 group-hover:opacity-[0.11] group-focus-within:opacity-[0.11] select-none"
                  style={{
                    backgroundImage:
                      "linear-gradient(#F5F5F5 1px, transparent 1px), linear-gradient(to right, #F5F5F5 1px, transparent 1px)",
                    backgroundSize: "24px 24px",
                    transform:
                      "translate3d(calc(var(--mouse-norm-x, 0) * -3px), calc(var(--mouse-norm-y, 0) * -3px), 0)",
                  }}
                />

                {/* Corner Technical Registration Marks */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1 left-1.5 select-none font-mono text-[9px] text-[#242424] transition-colors duration-300 group-hover:text-[#F5F5F5] group-focus-within:text-[#F5F5F5]"
                >
                  +
                </span>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1 right-1.5 select-none font-mono text-[9px] text-[#242424] transition-colors duration-300 group-hover:text-[#F5F5F5] group-focus-within:text-[#F5F5F5]"
                >
                  +
                </span>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-1 left-1.5 select-none font-mono text-[9px] text-[#242424] transition-colors duration-300 group-hover:text-[#F5F5F5] group-focus-within:text-[#F5F5F5]"
                >
                  +
                </span>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-1 right-1.5 select-none font-mono text-[9px] text-[#242424] transition-colors duration-300 group-hover:text-[#F5F5F5] group-focus-within:text-[#F5F5F5]"
                >
                  +
                </span>

                {/* Schematic Header Strip */}
                <div className="relative flex items-center justify-between uppercase tracking-[0.16em] sm:tracking-[0.2em]">
                  <div className="flex items-center gap-2">
                    <span className="relative flex h-2 w-2 items-center justify-center">
                      <span className="absolute inline-flex h-full w-full animate-blueprint-pulse rounded-full bg-[#F5F5F5]/30 motion-reduce:hidden" />
                      <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#F5F5F5]" />
                    </span>
                    <span className="font-semibold text-[#F5F5F5]">SYSTEM // SCHEMATIC</span>
                    <span
                      data-telemetry-status
                      className="hidden sm:inline-block text-[9px] tracking-widest text-[#8A8A8A]"
                    >
                      STANDBY // READY
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    {/* Live Coordinate Telemetry Display */}
                    <div
                      aria-hidden="true"
                      className="hidden md:flex items-center gap-1.5 border border-[#242424] bg-[#0A0A0A] px-2 py-0.5 text-[9px] tracking-widest text-[#8A8A8A]"
                    >
                      <span>COORD:</span>
                      <span className="text-[#F5F5F5]">
                        X:<span data-telemetry-x>000</span> Y:<span data-telemetry-y>000</span>
                      </span>
                    </div>
                    <div className="hidden sm:flex items-center gap-1 opacity-50">
                      <span className="h-1.5 w-px bg-[#8A8A8A]" />
                      <span className="h-1 w-px bg-[#8A8A8A]" />
                      <span className="h-1 w-px bg-[#8A8A8A]" />
                      <span className="h-2.5 w-px bg-[#F5F5F5]" />
                    </div>
                    <span className="transition-colors duration-200 group-hover:text-[#F5F5F5] group-focus-within:text-[#F5F5F5]">
                      BUILD [01]
                    </span>
                  </div>
                </div>

                {/* Center Blueprint Focal Reticle */}
                <div className="relative my-3 flex items-center justify-center sm:my-2">
                  <div className="relative border border-[#242424] bg-[#0A0A0A]/95 px-2.5 py-1.5 text-center font-mono text-[9px] uppercase tracking-[0.14em] text-[#F5F5F5] transition-all duration-300 group-hover:border-[#8A8A8A]/70 group-hover:bg-[#141414] group-focus-within:border-[#8A8A8A]/70 group-focus-within:bg-[#141414] sm:px-5 sm:py-2.5 sm:text-xs sm:tracking-[0.22em]">
                    <span
                      aria-hidden="true"
                      className="absolute -top-1 -left-1 text-[8px] text-[#8A8A8A]/60"
                    >
                      +
                    </span>
                    <span
                      aria-hidden="true"
                      className="absolute -top-1 -right-1 text-[8px] text-[#8A8A8A]/60"
                    >
                      +
                    </span>
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-1 -left-1 text-[8px] text-[#8A8A8A]/60"
                    >
                      +
                    </span>
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-1 -right-1 text-[8px] text-[#8A8A8A]/60"
                    >
                      +
                    </span>
                    <span>PROJECT 01 / DIGITAL PORTFOLIO / CURRENTLY BUILDING</span>
                  </div>
                </div>

                {/* Schematic Footer Strip */}
                <div className="relative flex items-center justify-between uppercase tracking-[0.16em] sm:tracking-[0.2em]">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[9px] font-bold text-[#F5F5F5] sm:text-xs">
                      REF: 01.00
                    </span>
                    <span className="text-[#8A8A8A]">//</span>
                    <span>FOUNDATION // 2025—2029</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#F5F5F5] opacity-75" />
                    <span>STATUS // ACTIVE</span>
                  </div>
                </div>
              </div>
            </ScrollReveal>

            {/* Technical Specs Footer with Tabular Hierarchy */}
            <ScrollRevealGroup
              baseDelay={140}
              step={60}
              className="grid grid-cols-1 gap-4 border-t border-[#242424] pt-5 font-mono text-xs sm:grid-cols-3 sm:gap-6 sm:pt-6"
            >
              <ScrollRevealGroupItem index={0}>
                <div className="space-y-1 border-[#242424] sm:border-r sm:pr-4">
                  <p className="uppercase tracking-[0.2em] text-[#8A8A8A]">01 // TIMELINE</p>
                  <p className="text-[#F5F5F5] font-semibold">2025 — 2029</p>
                </div>
              </ScrollRevealGroupItem>
              <ScrollRevealGroupItem index={1}>
                <div className="space-y-1 border-[#242424] sm:border-r sm:pr-4">
                  <p className="uppercase tracking-[0.2em] text-[#8A8A8A]">02 // STACK</p>
                  <p className="text-[#F5F5F5] font-semibold">NEXT.JS · REACT · TS · TAILWIND</p>
                </div>
              </ScrollRevealGroupItem>
              <ScrollRevealGroupItem index={2}>
                <div className="space-y-1">
                  <p className="uppercase tracking-[0.2em] text-[#8A8A8A]">03 // STATUS</p>
                  <p className="text-[#F5F5F5] font-semibold">ACTIVE DEVELOPMENT</p>
                </div>
              </ScrollRevealGroupItem>
            </ScrollRevealGroup>

            {/* Case Study Reveal: Accessible Technical Architecture Telemetry */}
            <div className="mt-5 border-t border-dashed border-[#242424] pt-3 font-mono">
              <button
                type="button"
                onClick={() => setIsTelemetryExpanded((prev) => !prev)}
                aria-expanded={isTelemetryExpanded}
                aria-controls="project-01-expanded-telemetry"
                className="group/btn flex w-full items-center justify-between py-1 text-left text-[10px] uppercase tracking-[0.2em] text-[#8A8A8A] transition-colors duration-200 hover:text-[#F5F5F5] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F5F5F5] cursor-pointer sm:text-xs"
              >
                <div className="flex items-center gap-2">
                  <span className="text-[#F5F5F5]">{isTelemetryExpanded ? "[ − ]" : "[ + ]"}</span>
                  <span>SYSTEM ARCHITECTURE TELEMETRY</span>
                  <span className="hidden sm:inline-block text-[#8A8A8A]/60">
                    // REAL ENGINE SPEC
                  </span>
                </div>
                <span className="text-[10px] tracking-[0.16em] text-[#8A8A8A] transition-colors group-hover/btn:text-[#F5F5F5]">
                  {isTelemetryExpanded ? "COLLAPSE ▲" : "INSPECT ▼"}
                </span>
              </button>

              {/* Fluid Expandable Drawer: opens on hover, focus-within, or button toggle */}
              <div
                id="project-01-expanded-telemetry"
                className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                  isTelemetryExpanded
                    ? "grid-rows-[1fr] opacity-100"
                    : "grid-rows-[0fr] opacity-0 group-hover:grid-rows-[1fr] group-hover:opacity-100 group-focus-within:grid-rows-[1fr] group-focus-within:opacity-100"
                }`}
              >
                <div className="overflow-hidden">
                  <div className="grid grid-cols-1 gap-3.5 border-t border-[#242424] pt-4 font-mono text-xs sm:grid-cols-3 sm:gap-6">
                    <div className="space-y-1 border-[#242424] sm:border-r sm:pr-4">
                      <p className="text-[10px] uppercase tracking-[0.2em] text-[#8A8A8A] sm:text-xs">
                        04 // ARCHITECTURE
                      </p>
                      <p className="text-[#F5F5F5] text-xs leading-relaxed">
                        APP ROUTER · SERVER-FIRST · ISOMORPHIC
                      </p>
                    </div>
                    <div className="space-y-1 border-[#242424] sm:border-r sm:pr-4">
                      <p className="text-[10px] uppercase tracking-[0.2em] text-[#8A8A8A] sm:text-xs">
                        05 // RUNTIME
                      </p>
                      <p className="text-[#F5F5F5] text-xs leading-relaxed">
                        REACT 19 · TS 5 · ZERO EXTERNAL ANIMATION LIBS
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] uppercase tracking-[0.2em] text-[#8A8A8A] sm:text-xs">
                        06 // REPOSITORY SPEC
                      </p>
                      <p className="text-[#F5F5F5] text-xs leading-relaxed">
                        VERIFIED SOURCE · PRODUCTION EDGE
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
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
