import type { JSX } from "react";
import { ScrollReveal } from "@/components/scroll-reveal";

export function About(): JSX.Element {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="w-full border-t border-[#242424] bg-[#0A0A0A] text-[#F5F5F5] scroll-mt-20"
    >
      <div className="mx-auto flex w-full max-w-7xl flex-col px-5 py-14 sm:px-8 sm:py-22 lg:px-12 lg:py-28">
        {/* Section Header / Meta Indicator */}
        <ScrollReveal>
          <div className="flex items-center justify-between font-mono text-xs uppercase tracking-[0.25em] text-[#8A8A8A] sm:text-sm">
            <div className="flex items-center gap-2.5">
              <span className="select-none font-mono text-[10px] text-[#242424] sm:text-xs">+</span>
              <span>// ABOUT</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="text-[11px] tracking-[0.2em] sm:text-xs">INDEX [02]</span>
              <span className="select-none font-mono text-[10px] text-[#242424] sm:text-xs">+</span>
            </div>
          </div>
        </ScrollReveal>

        {/* Animated Editorial Divider */}
        <ScrollReveal variant="divider" delay={100}>
          <div className="my-8 w-full border-t border-[#242424] sm:my-10" />
        </ScrollReveal>

        {/* Main Editorial Content Grid */}
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Column: Large Editorial Headline */}
          <ScrollReveal variant="heading" delay={150} className="lg:col-span-7 xl:col-span-8">
            <h2
              id="about-heading"
              className="text-3xl font-bold uppercase leading-[1.08] tracking-[-0.03em] text-[#F5F5F5] sm:text-4xl md:text-5xl lg:text-6xl"
            >
              Building my foundation.
              <br />
              Learning by building.
              <br />
              <span className="text-[#8A8A8A]">Growing with every project.</span>
            </h2>
          </ScrollReveal>

          {/* Right Column: Narrative & Grounded Pillars */}
          <ScrollReveal delay={250} className="flex flex-col justify-between space-y-8 lg:col-span-5 xl:col-span-4">
            <div className="space-y-4">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#8A8A8A] sm:text-sm">
                THE MINDSET
              </p>
              <p className="text-base font-light leading-relaxed text-[#F5F5F5] sm:text-lg">
                I&apos;m a B.Tech student and developer focused on learning how things work, building useful digital experiences, and continuously improving through real projects and experimentation.
              </p>
            </div>

            {/* Authentic Status & Craft Matrix */}
            <div className="space-y-3 border-t border-[#242424] pt-6 font-mono text-xs text-[#8A8A8A]">
              <div className="group flex flex-wrap items-baseline justify-between gap-2 py-0.5 transition-colors duration-200 hover:text-[#F5F5F5]">
                <span className="uppercase tracking-[0.18em] transition-transform duration-200 group-hover:translate-x-0.5">ROLE</span>
                <span className="text-[#F5F5F5]">B.TECH STUDENT &amp; DEVELOPER</span>
              </div>
              <div className="group flex flex-wrap items-baseline justify-between gap-2 py-0.5 transition-colors duration-200 hover:text-[#F5F5F5]">
                <span className="uppercase tracking-[0.18em] transition-transform duration-200 group-hover:translate-x-0.5">APPROACH</span>
                <span className="text-[#F5F5F5]">BUILD · LEARN · ITERATE</span>
              </div>
              <div className="group flex flex-wrap items-baseline justify-between gap-2 py-0.5 transition-colors duration-200 hover:text-[#F5F5F5]">
                <span className="uppercase tracking-[0.18em] transition-transform duration-200 group-hover:translate-x-0.5">DISCIPLINE</span>
                <span className="text-[#F5F5F5]">SOFTWARE ENGINEERING</span>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
