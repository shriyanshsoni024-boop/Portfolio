"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowDown, Menu, X } from "lucide-react";
import { useEffect, useState, type JSX } from "react";
import { HeroLaptopVisual } from "@/components/portfolio/hero-laptop-visual";
import { ContactButton } from "@/components/ui/contact-button";
import { LiveProjectButton } from "@/components/ui/live-project-button";
import { NAV_ITEMS, SITE_META } from "@/lib/portfolio-data";

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

/**
 * Full-viewport Hero section featuring Shriyansh Soni's profile,
 * non-overlapping centered HP Victus gaming laptop visual,
 * responsive desktop/mobile navigation, tagline, and primary CTAs.
 */
export function HeroSection(): JSX.Element {
  const shouldReduceMotion = useReducedMotion();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    if (menuOpen) window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const fadeUp = (delay: number) =>
    shouldReduceMotion
      ? { initial: { opacity: 1 }, animate: { opacity: 1 } }
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.7, delay, ease: EASE_OUT_EXPO },
        };

  return (
    <section
      id="hero"
      aria-label="Introduction"
      className="relative flex min-h-[100dvh] w-full flex-col justify-between overflow-x-clip bg-[#0C0C0C] text-[#D7E2EA]"
    >
      {/* Subtle atmospheric dot-matrix grid and ambient radial depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.055]"
        style={{
          backgroundImage: "radial-gradient(#D7E2EA 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[52%] h-[54vw] max-h-[620px] w-[54vw] max-w-[620px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(187,204,215,0.1)_0%,rgba(100,105,115,0.04)_45%,rgba(12,12,12,0)_72%)] blur-3xl"
      />

      {/* Top Navigation */}
      <motion.header
        {...fadeUp(0)}
        className="relative z-40 mx-auto w-full max-w-[1440px] px-5 py-5 sm:px-8 sm:py-6 lg:px-14"
      >
        <div className="flex items-center justify-between">
          <a
            href="#hero"
            aria-label={`${SITE_META.fullName} — Back to top`}
            className="text-sm font-bold uppercase tracking-[0.26em] text-[#D7E2EA] transition-opacity duration-200 hover:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7E2EA] focus-visible:ring-offset-4 focus-visible:ring-offset-[#0C0C0C] sm:text-base"
          >
            {SITE_META.shortName}
          </a>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary Navigation"
            className="hidden items-center gap-7 md:flex lg:gap-10"
          >
            {NAV_ITEMS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="text-xs font-medium uppercase tracking-[0.22em] text-[#D7E2EA]/85 transition-opacity duration-200 hover:opacity-55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7E2EA] focus-visible:ring-offset-4 focus-visible:ring-offset-[#0C0C0C] lg:text-[13px]"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex items-center justify-center rounded-full border border-[#D7E2EA]/25 p-2.5 text-[#D7E2EA] transition-colors hover:border-[#D7E2EA]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7E2EA] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0C0C0C] md:hidden"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {menuOpen && (
            <motion.nav
              id="mobile-nav-drawer"
              aria-label="Mobile Navigation"
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
              className="mt-4 flex flex-col gap-1 rounded-3xl border border-[#D7E2EA]/15 bg-[#121417]/95 p-4 backdrop-blur-md md:hidden"
            >
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-2xl px-4 py-3 text-xs font-medium uppercase tracking-[0.24em] text-[#D7E2EA] transition-colors hover:bg-[#D7E2EA]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7E2EA]"
                >
                  {item.label}
                </a>
              ))}
            </motion.nav>
          )}
        </AnimatePresence>
      </motion.header>

      {/* Main Centered Composition — zero overlap between heading, laptop, and CTAs */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1440px] flex-1 flex-col items-center justify-center gap-5 px-5 py-4 text-center sm:gap-6 sm:px-8 sm:py-6 lg:gap-7 lg:px-14">
        {/* Eyebrow & Headline */}
        <div className="flex flex-col items-center gap-2.5 sm:gap-3">
          <motion.div
            {...fadeUp(0.06)}
            className="flex flex-wrap items-center justify-center gap-2.5"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-[#D7E2EA]/20 bg-[#141619]/80 px-3.5 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-[#BBCCD7] sm:text-xs">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[#BBCCD7]"
              />
              {SITE_META.role}
            </span>
            <span className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#D7E2EA]/60 sm:text-xs">
              {SITE_META.journeyRange} · {SITE_META.academicYearLabel}
            </span>
          </motion.div>

          <motion.h1
            {...fadeUp(0.12)}
            className="text-gradient-steel-x text-[clamp(2.5rem,7.2vw,6.4rem)] font-black uppercase leading-[0.9] tracking-[-0.035em] select-none"
          >
            Shriyansh Soni
          </motion.h1>
        </div>

        {/* Centered Interactive HP Victus Mini Laptop Experience */}
        <div className="w-full py-1 sm:py-2">
          <HeroLaptopVisual />
          <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.22em] text-[#D7E2EA]/45 sm:text-[11px]">
            Interactive · Try Power, screen nav, or type on the keyboard
          </p>
        </div>

        {/* Supporting Tagline & Primary CTAs cleanly below laptop */}
        <motion.div
          {...fadeUp(0.28)}
          className="flex w-full max-w-3xl flex-col items-center gap-4 pt-1 sm:flex-row sm:justify-center sm:gap-6"
        >
          <p className="text-base font-medium uppercase tracking-[0.06em] text-[#D7E2EA]/85 sm:text-lg lg:text-xl">
            {SITE_META.tagline}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <ContactButton href="#contact" label="Contact Me" size="md" />
            <LiveProjectButton
              href={SITE_META.githubUrl}
              label="GitHub"
              projectName="Shriyansh Soni GitHub Profile"
            />
          </div>
        </motion.div>
      </div>

      {/* Bottom Scroll Cue */}
      <motion.div
        {...fadeUp(0.36)}
        className="relative z-20 mx-auto flex w-full max-w-[1440px] items-center justify-between px-5 pb-6 pt-2 text-[11px] uppercase tracking-[0.22em] text-[#D7E2EA]/55 sm:px-8 sm:pb-7 lg:px-14"
      >
        <span>{SITE_META.journeyRange}</span>
        <a
          href="#about"
          aria-label="Scroll to About section"
          className="group inline-flex items-center gap-2 transition-colors duration-200 hover:text-[#D7E2EA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7E2EA] focus-visible:ring-offset-4 focus-visible:ring-offset-[#0C0C0C]"
        >
          <span>Scroll</span>
          <ArrowDown
            aria-hidden="true"
            className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5"
          />
        </a>
        <span className="hidden sm:inline">{SITE_META.academicYearLabel}</span>
      </motion.div>
    </section>
  );
}
