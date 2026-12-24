"use client";

import type { JSX } from "react";
import { ContactButton } from "@/components/ui/contact-button";
import { ScrollRevealParagraph } from "@/components/ui/scroll-reveal-paragraph";
import { ViewportReveal } from "@/components/ui/viewport-reveal";
import { SITE_META } from "@/lib/portfolio-data";

/**
 * Centered About section with gradient display heading, scroll-linked
 * character-by-character narrative reveal, and verified profile pills.
 */
export function AboutSection(): JSX.Element {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative flex min-h-[82dvh] w-full items-center justify-center overflow-x-clip bg-[#0C0C0C] px-5 py-24 sm:px-8 sm:py-32 lg:px-14 lg:py-40 scroll-mt-10"
    >
      {/* Subtle centered depth glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[44vw] max-h-[520px] w-[44vw] max-w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(187,204,215,0.08)_0%,rgba(12,12,12,0)_70%)] blur-2xl"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center text-center">
        <ViewportReveal>
          <p className="mb-4 text-xs font-medium uppercase tracking-[0.26em] text-[#BBCCD7]/70 sm:text-sm">
            About
          </p>
          <h2
            id="about-heading"
            className="text-gradient-steel-x text-[clamp(3rem,9.2vw,8rem)] font-black uppercase leading-[0.9] tracking-[-0.03em]"
          >
            About Me
          </h2>
        </ViewportReveal>

        <div className="mt-8 sm:mt-12">
          <ScrollRevealParagraph
            text={SITE_META.aboutCopy}
            className="mx-auto max-w-3xl text-xl font-normal leading-[1.42] tracking-[-0.01em] text-[#D7E2EA] sm:text-2xl md:text-3xl lg:text-[2.1rem]"
          />
        </div>

        {/* Grounded Profile Pills */}
        <ViewportReveal
          delay={0.08}
          className="mt-10 flex flex-wrap items-center justify-center gap-3 sm:mt-12"
        >
          <span className="rounded-full border border-[#D7E2EA]/16 bg-[#141619] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-[#D7E2EA]/85 sm:text-[13px]">
            {SITE_META.role}
          </span>
          <span className="rounded-full border border-[#D7E2EA]/16 bg-[#141619] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-[#D7E2EA]/85 sm:text-[13px]">
            B.Tech {SITE_META.journeyRange}
          </span>
          <span className="rounded-full border border-[#D7E2EA]/16 bg-[#141619] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-[#BBCCD7] sm:text-[13px]">
            {SITE_META.academicYearLabel}
          </span>
        </ViewportReveal>

        <ViewportReveal delay={0.14} className="mt-10 sm:mt-14">
          <ContactButton href="#contact" label="Get in Touch" size="lg" />
        </ViewportReveal>
      </div>
    </section>
  );
}
