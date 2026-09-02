import type { JSX } from "react";
import {
  ScrollReveal,
  ScrollRevealGroup,
  ScrollRevealGroupItem,
} from "@/components/scroll-reveal";

interface ExplorationArea {
  readonly number: string;
  readonly title: string;
  readonly description: string;
}

const EXPLORATION_AREAS: readonly ExplorationArea[] = [
  {
    number: "01",
    title: "WEB DEVELOPMENT",
    description:
      "Going deeper into modern frontend development, responsive interfaces, and building polished web experiences.",
  },
  {
    number: "02",
    title: "SOFTWARE DEVELOPMENT",
    description:
      "Strengthening programming fundamentals, problem solving, data structures, and software engineering practices.",
  },
  {
    number: "03",
    title: "LINUX / SYSTEMS",
    description:
      "Learning more about Linux, the command line, system fundamentals, and how software works closer to the machine.",
  },
  {
    number: "04",
    title: "APIS & BACKEND",
    description:
      "Exploring how applications communicate, how APIs work, and how backend systems connect with frontend experiences.",
  },
  {
    number: "05",
    title: "AI / ML",
    description:
      "Exploring artificial intelligence and machine learning concepts while understanding where they can be useful in real applications.",
  },
  {
    number: "06",
    title: "EXPERIMENTATION",
    description:
      "Trying new tools, technologies, workflows, and ideas to discover what I genuinely enjoy building.",
  },
] as const;

export function CurrentlyExploring(): JSX.Element {
  return (
    <section
      id="currently-exploring"
      aria-labelledby="currently-exploring-heading"
      className="w-full border-t border-[#242424] bg-[#0A0A0A] text-[#F5F5F5] scroll-mt-20"
    >
      <div className="mx-auto flex w-full max-w-7xl flex-col px-5 py-14 sm:px-8 sm:py-22 lg:px-12 lg:py-28">
        {/* Section Header / Meta Indicator */}
        <ScrollReveal>
          <div className="flex items-center justify-between font-mono text-xs uppercase tracking-[0.25em] text-[#8A8A8A] sm:text-sm">
            <div className="flex items-center gap-2.5">
              <span className="select-none font-mono text-[10px] text-[#242424] sm:text-xs">+</span>
              <span>// CURRENTLY EXPLORING</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="text-[11px] tracking-[0.2em] sm:text-xs">INDEX [06]</span>
              <span className="select-none font-mono text-[10px] text-[#242424] sm:text-xs">+</span>
            </div>
          </div>
        </ScrollReveal>

        {/* Animated Editorial Divider */}
        <ScrollReveal variant="divider" delay={100}>
          <div className="my-8 w-full border-t border-[#242424] sm:my-10" />
        </ScrollReveal>

        {/* Section Headline & Intro */}
        <div className="mb-10 sm:mb-12 md:mb-16">
          <ScrollReveal delay={80}>
            <p className="font-mono text-xs uppercase tracking-[0.28em] text-[#8A8A8A] sm:text-sm">
              AREAS OF CURIOSITY
            </p>
          </ScrollReveal>
          <ScrollReveal variant="heading" delay={120}>
            <h2
              id="currently-exploring-heading"
              className="mt-3 text-3xl font-bold uppercase leading-[1.08] tracking-[-0.03em] text-[#F5F5F5] sm:text-4xl md:text-5xl lg:text-6xl"
            >
              LEARNING. BUILDING.
              <br />
              <span className="text-[#8A8A8A]">GOING DEEPER.</span>
            </h2>
          </ScrollReveal>
          <ScrollReveal delay={180}>
            <p className="mt-4 max-w-2xl text-base font-light leading-relaxed text-[#8A8A8A] sm:text-lg">
              Curiosity is the roadmap. These are the areas I&apos;m exploring right now.
            </p>
          </ScrollReveal>
        </div>

        {/* Numbered Editorial Grid with Parent-Triggered Stagger */}
        <ScrollRevealGroup
          baseDelay={100}
          step={70}
          className="grid grid-cols-1 gap-px border border-[#242424] bg-[#242424] md:grid-cols-2 lg:grid-cols-3"
        >
          {EXPLORATION_AREAS.map((area, idx) => (
            <ScrollRevealGroupItem key={area.number} index={idx} className="h-full">
              <div className="group flex h-full flex-col justify-between bg-[#0A0A0A] p-6 transition-all duration-300 hover:bg-[#121212]/70 sm:p-8 md:p-10">
                <div>
                  {/* Number & Active Tag */}
                  <div className="flex items-center justify-between font-mono text-xs uppercase tracking-[0.2em] text-[#8A8A8A]">
                    <span className="transition-transform duration-200 group-hover:translate-x-0.5">{area.number} //</span>
                    <span className="text-[10px] tracking-[0.2em] text-[#8A8A8A] transition-colors duration-200 group-hover:text-[#F5F5F5]">
                      ACTIVE FOCUS
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="mt-6 text-lg font-bold uppercase tracking-tight text-[#F5F5F5] transition-all duration-200 group-hover:translate-x-1 group-hover:text-white sm:text-xl md:text-2xl">
                    {area.title}
                  </h3>

                  {/* Description */}
                  <p className="mt-4 text-sm font-light leading-relaxed text-[#8A8A8A] transition-colors duration-200 group-hover:text-[#A0A0A0] sm:text-base">
                    {area.description}
                  </p>
                </div>

                {/* Bottom Context Marker */}
                <div className="mt-8 border-t border-[#242424] pt-4 font-mono text-[10px] uppercase tracking-[0.2em] text-[#8A8A8A] transition-colors duration-200 group-hover:text-[#A0A0A0] sm:text-[11px]">
                  2ND YEAR · 2026
                </div>
              </div>
            </ScrollRevealGroupItem>
          ))}
        </ScrollRevealGroup>
      </div>
    </section>
  );
}
