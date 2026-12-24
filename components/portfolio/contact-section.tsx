"use client";

import { ArrowUpRight } from "lucide-react";
import type { JSX } from "react";
import { ViewportReveal } from "@/components/ui/viewport-reveal";
import {
  CONTACT_CHANNELS,
  NAV_ITEMS,
  SITE_META,
} from "@/lib/portfolio-data";

/**
 * Contact section and minimal semantic footer wired directly to Shriyansh's
 * verified Email, GitHub, and LinkedIn links.
 */
export function ContactSection(): JSX.Element {
  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="relative z-10 w-full rounded-t-[2.5rem] border-t border-[#D7E2EA]/14 bg-[#111316] text-[#D7E2EA] sm:rounded-t-[3.5rem] lg:rounded-t-[4.5rem] scroll-mt-10"
    >
      <div className="mx-auto w-full max-w-[1360px] px-5 pb-12 pt-20 sm:px-8 sm:pt-28 lg:px-14 lg:pt-32">
        <ViewportReveal className="mb-12 sm:mb-16">
          <p className="mb-4 text-xs font-medium uppercase tracking-[0.26em] text-[#BBCCD7]/70 sm:text-sm">
            Contact
          </p>
          <h2
            id="contact-heading"
            className="text-gradient-steel-x text-[clamp(2.8rem,8.8vw,7.8rem)] font-black uppercase leading-[0.88] tracking-[-0.03em]"
          >
            Let&apos;s Connect
          </h2>
          <p className="mt-5 max-w-2xl text-base font-light leading-relaxed text-[#D7E2EA]/72 sm:text-lg">
            Always open to learning, collaborating on meaningful projects, and
            having good conversations about tech.
          </p>
        </ViewportReveal>

        <div className="flex flex-col border-t border-[#D7E2EA]/14">
          {CONTACT_CHANNELS.map((channel, idx) => (
            <ViewportReveal key={channel.index} delay={idx * 0.06} yOffset={16}>
              <a
                href={channel.href}
                target={channel.isExternal ? "_blank" : undefined}
                rel={channel.isExternal ? "noopener noreferrer" : undefined}
                aria-label={`${channel.label}: ${channel.value}`}
                className="group flex flex-col justify-between gap-3 border-b border-[#D7E2EA]/14 py-7 transition-colors duration-200 hover:bg-[#D7E2EA]/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7E2EA] focus-visible:ring-offset-4 focus-visible:ring-offset-[#111316] sm:flex-row sm:items-center sm:px-3 sm:py-9"
              >
                <div className="flex items-baseline gap-4 sm:gap-7">
                  <span className="text-2xl font-black tracking-[-0.02em] text-[#D7E2EA]/30 sm:text-4xl">
                    {channel.index}
                  </span>
                  <span className="text-xl font-extrabold uppercase tracking-[-0.01em] text-[#D7E2EA] transition-transform duration-200 group-hover:translate-x-1 sm:text-3xl">
                    {channel.label}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <span className="break-all text-sm font-light text-[#D7E2EA]/75 transition-colors group-hover:text-[#D7E2EA] sm:break-normal sm:text-base">
                    {channel.value}
                  </span>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="h-5 w-5 shrink-0 text-[#BBCCD7] transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
                  />
                </div>
              </a>
            </ViewportReveal>
          ))}
        </div>

        {/* Minimal Footer */}
        <footer className="mt-14 flex flex-col gap-6 pt-4 sm:mt-16">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="space-y-1">
              <p className="text-sm font-bold uppercase tracking-[0.22em] text-[#D7E2EA]">
                {SITE_META.fullName}
              </p>
              <p className="text-xs uppercase tracking-[0.18em] text-[#D7E2EA]/50">
                {SITE_META.role} · {SITE_META.journeyRange}
              </p>
            </div>

            <nav
              aria-label="Footer Navigation"
              className="flex flex-wrap items-center gap-5 sm:gap-7"
            >
              {NAV_ITEMS.filter((item) => item.href !== "#contact").map(
                (item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    className="text-xs font-medium uppercase tracking-[0.2em] text-[#D7E2EA]/65 transition-colors hover:text-[#D7E2EA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7E2EA] focus-visible:ring-offset-4 focus-visible:ring-offset-[#111316]"
                  >
                    {item.label}
                  </a>
                )
              )}
            </nav>
          </div>

          <div className="flex flex-col justify-between gap-3 border-t border-[#D7E2EA]/10 pt-6 text-xs uppercase tracking-[0.18em] text-[#D7E2EA]/45 sm:flex-row sm:items-center">
            <span>© 2026 {SITE_META.fullName}</span>
            <a
              href="#hero"
              className="transition-colors hover:text-[#D7E2EA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7E2EA] focus-visible:ring-offset-2 focus-visible:ring-offset-[#111316]"
            >
              Back to top ↑
            </a>
          </div>
        </footer>
      </div>
    </section>
  );
}
