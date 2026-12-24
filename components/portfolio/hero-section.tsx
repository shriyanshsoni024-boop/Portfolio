"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { JSX } from "react";
import { ContactButton } from "@/components/ui/contact-button";
import { MagneticPortrait } from "@/components/ui/magnetic-portrait";
import { HERO_PORTRAIT, NAV_ITEMS, SITE_META } from "@/lib/portfolio-data";

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

/**
 * Full-viewport Hero section with horizontal uppercase navigation,
 * oversized gradient heading, supporting statement, Contact Me pill CTA,
 * and centered magnetic cutout portrait.
 */
export function HeroSection(): JSX.Element {
  const shouldReduceMotion = useReducedMotion();

  const fadeUp = (delay: number) =>
    shouldReduceMotion
      ? { initial: { opacity: 1 }, animate: { opacity: 1 } }
      : {
          initial: { opacity: 0, y: 20 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.7, delay, ease: EASE_OUT_EXPO },
        };

  return (
    <section
      id="hero"
      aria-label="Introduction"
      className="relative flex min-h-[100dvh] w-full flex-col justify-between overflow-x-clip bg-[#0C0C0C] text-[#D7E2EA]"
    >
      {/* Subtle atmospheric radial glow behind portrait */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[52%] h-[52vw] max-h-[620px] w-[52vw] max-w-[620px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(187,204,215,0.14)_0%,rgba(100,105,115,0.06)_45%,rgba(12,12,12,0)_72%)] blur-2xl"
      />

      {/* Horizontal Navigation Bar */}
      <motion.header
        {...fadeUp(0)}
        className="relative z-30 mx-auto flex w-full max-w-[1440px] items-center justify-between px-5 py-6 sm:px-8 sm:py-7 lg:px-14"
      >
        <a
          href="#hero"
          aria-label={`${SITE_META.name} — Back to top`}
          className="text-sm font-bold uppercase tracking-[0.26em] text-[#D7E2EA] transition-opacity duration-200 hover:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7E2EA] focus-visible:ring-offset-4 focus-visible:ring-offset-[#0C0C0C] sm:text-base"
        >
          {SITE_META.name}
        </a>

        <nav
          aria-label="Primary Navigation"
          className="flex items-center gap-4 sm:gap-8 lg:gap-11"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#D7E2EA] transition-opacity duration-200 hover:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7E2EA] focus-visible:ring-offset-4 focus-visible:ring-offset-[#0C0C0C] sm:text-xs sm:tracking-[0.22em] lg:text-[13px]"
            >
              {item.label}
            </a>
          ))}
        </nav>
      </motion.header>

      {/* Main Centered Hero Composition */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1440px] flex-1 flex-col items-center justify-end px-4 pt-6 sm:px-8 lg:px-14">
        {/* Oversized Headline */}
        <motion.h1
          {...fadeUp(0.1)}
          className="text-gradient-steel-x relative z-10 text-center text-[clamp(3.6rem,13.5vw,13.2rem)] font-black uppercase leading-[0.86] tracking-[-0.04em] select-none"
        >
          Hi, I&apos;m Jack
        </motion.h1>

        {/* Portrait layered cleanly over the lower headline band & CTA */}
        <div className="relative -mt-6 flex w-full flex-col items-center sm:-mt-10 md:-mt-14 lg:-mt-20">
          <MagneticPortrait
            src={HERO_PORTRAIT.src}
            fallbackSrc={HERO_PORTRAIT.fallbackSrc}
            alt={HERO_PORTRAIT.alt}
            className="z-10 w-full max-w-[340px] sm:max-w-[420px] md:max-w-[480px] lg:max-w-[540px]"
          />

          {/* Supporting Copy & Primary CTA overlaid gracefully along bottom third */}
          <div className="relative z-20 -mt-12 flex w-full flex-col items-center gap-6 pb-10 text-center sm:-mt-16 sm:pb-12 md:flex-row md:items-end md:justify-between md:text-left lg:pb-14">
            <motion.p
              {...fadeUp(0.22)}
              className="max-w-sm text-base font-light leading-snug text-[#D7E2EA]/90 sm:text-lg lg:max-w-md lg:text-xl"
            >
              A 3D creator driven by crafting striking and unforgettable
              projects.
            </motion.p>

            <motion.div {...fadeUp(0.32)}>
              <ContactButton href="#contact" label="Contact Me" size="lg" />
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
