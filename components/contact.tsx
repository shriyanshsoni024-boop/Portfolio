import type { JSX } from "react";
import {
  ScrollReveal,
  ScrollRevealGroup,
  ScrollRevealGroupItem,
} from "@/components/scroll-reveal";

interface ContactChannel {
  readonly number: string;
  readonly label: string;
  readonly value: string;
  readonly href: string;
  readonly isExternal: boolean;
}

/**
 * Editorial contact channels with verified contact details.
 */
const CONTACT_CHANNELS: readonly ContactChannel[] = [
  {
    number: "01",
    label: "EMAIL",
    value: "shriyanshsoni024@gmail.com",
    href: "mailto:shriyanshsoni024@gmail.com",
    isExternal: false,
  },
  {
    number: "02",
    label: "GITHUB",
    value: "github.com/shriyanshsoni024-boop",
    href: "https://github.com/shriyanshsoni024-boop",
    isExternal: true,
  },
  {
    number: "03",
    label: "LINKEDIN",
    value: "linkedin.com/in/shriyansh-soni-306344378",
    href: "https://www.linkedin.com/in/shriyansh-soni-306344378",
    isExternal: true,
  },
] as const;

export function Contact(): JSX.Element {
  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="w-full border-t border-[#242424] bg-[#0A0A0A] text-[#F5F5F5] scroll-mt-20"
    >
      <div className="mx-auto flex w-full max-w-7xl flex-col px-5 py-14 sm:px-8 sm:py-22 lg:px-12 lg:py-28">
        {/* Section Header / Meta Indicator */}
        <ScrollReveal>
          <div className="flex items-center justify-between font-mono text-xs uppercase tracking-[0.25em] text-[#8A8A8A] sm:text-sm">
            <div className="flex items-center gap-2.5">
              <span className="select-none font-mono text-[10px] text-[#242424] sm:text-xs">+</span>
              <span>// CONTACT</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="text-[11px] tracking-[0.2em] sm:text-xs">INDEX [07]</span>
              <span className="select-none font-mono text-[10px] text-[#242424] sm:text-xs">+</span>
            </div>
          </div>
        </ScrollReveal>

        {/* Animated Editorial Divider */}
        <ScrollReveal variant="divider" delay={100}>
          <div className="my-8 w-full border-t border-[#242424] sm:my-10" />
        </ScrollReveal>

        {/* Main Closing Statement */}
        <div className="mb-12 sm:mb-16 md:mb-20">
          <ScrollReveal delay={80}>
            <p className="font-mono text-xs uppercase tracking-[0.28em] text-[#8A8A8A] sm:text-sm">
              GET IN TOUCH
            </p>
          </ScrollReveal>
          <ScrollReveal variant="heading" delay={120}>
            <h2
              id="contact-heading"
              className="mt-4 text-[clamp(2rem,7vw,7.5rem)] font-bold uppercase leading-[0.92] tracking-[-0.04em] text-[#F5F5F5]"
            >
              LET&apos;S BUILD
              <br />
              SOMETHING
              <br />
              <span className="text-[#8A8A8A]">WORTH REMEMBERING.</span>
            </h2>
          </ScrollReveal>
          <ScrollReveal delay={180}>
            <p className="mt-6 max-w-2xl text-base font-light leading-relaxed text-[#8A8A8A] sm:text-lg md:text-xl">
              Open to learning, building, collaborating, and meaningful conversations.
            </p>
          </ScrollReveal>
        </div>

        {/* Contact Links with Parent-Triggered Stagger */}
        <ScrollRevealGroup
          baseDelay={100}
          step={80}
          className="divide-y divide-[#242424] border-y border-[#242424]"
        >
          {CONTACT_CHANNELS.map((channel, idx) => (
            <ScrollRevealGroupItem key={channel.number} index={idx}>
              <a
                href={channel.href}
                target={channel.isExternal ? "_blank" : undefined}
                rel={channel.isExternal ? "noopener noreferrer" : undefined}
                aria-label={`${channel.label} (${channel.value})`}
                className="group flex flex-col justify-between px-4 py-6 transition-colors duration-200 hover:bg-[#121212]/50 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F5F5F5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0A] sm:px-6 sm:py-8 md:flex-row md:items-center -mx-4 sm:-mx-6"
              >
                <div className="flex items-baseline gap-4 sm:gap-6">
                  <span className="font-mono text-xs uppercase tracking-[0.25em] text-[#8A8A8A] transition-transform duration-200 group-hover:translate-x-0.5">
                    {channel.number} —
                  </span>
                  <span className="text-lg font-semibold uppercase tracking-tight text-[#F5F5F5] transition-all duration-200 group-hover:translate-x-1 group-hover:text-white sm:text-xl md:text-2xl">
                    {channel.label}
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between gap-4 font-mono text-xs uppercase tracking-[0.2em] text-[#8A8A8A] md:mt-0">
                  <span className="transition-colors duration-200 group-hover:text-[#F5F5F5] break-all sm:break-normal">
                    {channel.value}
                  </span>
                  <span
                    aria-hidden="true"
                    className="text-base text-[#8A8A8A] transition-all duration-200 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-[#F5F5F5]"
                  >
                    ↗
                  </span>
                </div>
              </a>
            </ScrollRevealGroupItem>
          ))}
        </ScrollRevealGroup>

        {/* Subtle Bottom Meta */}
        <ScrollReveal delay={200}>
          <div className="mt-16 flex flex-col justify-between gap-4 font-mono text-xs text-[#8A8A8A] sm:flex-row sm:items-center">
            <span className="uppercase tracking-[0.2em]">
              SHRIYANSH // B.TECH [2025—2029]
            </span>
            <span className="uppercase tracking-[0.2em]">
              END OF TRANSMISSION
            </span>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
