"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowDown, Menu, X } from "lucide-react";
import { useEffect, useState, type JSX } from "react";
import { ContactButton } from "@/components/ui/contact-button";
import { LiveProjectButton } from "@/components/ui/live-project-button";
import { NAV_ITEMS, SITE_META } from "@/lib/portfolio-data";

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

/**
 * Full-viewport Hero section featuring Shriyansh Soni's real profile details,
 * responsive desktop/mobile navigation, oversized metallic gradient typography,
 * tagline, primary CTAs, and subtle atmospheric dot-grid styling.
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
      {/* Subtle atmospheric glow and understated dot grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage: "radial-gradient(#D7E2EA 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[48%] h-[58vw] max-h-[680px] w-[58vw] max-w-[680px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(187,204,215,0.12)_0%,rgba(100,105,115,0.05)_45%,rgba(12,12,12,0)_72%)] blur-3xl"
      />

      {/* Top Navigation */}
      <motion.header
        {...fadeUp(0)}
        className="relative z-40 mx-auto w-full max-w-[1440px] px-5 py-6 sm:px-8 sm:py-7 lg:px-14"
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

      {/* Main Hero Display */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-center px-5 py-10 sm:px-8 sm:py-14 lg:px-14">
        <motion.div
          {...fadeUp(0.08)}
          className="mb-5 flex flex-wrap items-center gap-3 sm:mb-7"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-[#D7E2EA]/20 bg-[#141619]/80 px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#BBCCD7] sm:text-xs">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-[#BBCCD7]"
            />
            {SITE_META.role}
          </span>
          <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#D7E2EA]/60 sm:text-xs">
            B.Tech {SITE_META.journeyRange} · {SITE_META.academicYearLabel}
          </span>
        </motion.div>

        <motion.h1
          {...fadeUp(0.16)}
          className="text-gradient-steel-x text-[clamp(3.1rem,11.6vw,11.2rem)] font-black uppercase leading-[0.86] tracking-[-0.04em] select-none"
        >
          Shriyansh
          <br />
          Soni
        </motion.h1>

        <div className="mt-8 grid grid-cols-1 items-end gap-8 border-t border-[#D7E2EA]/12 pt-8 sm:mt-12 sm:pt-10 lg:grid-cols-12">
          <motion.div {...fadeUp(0.24)} className="space-y-3 lg:col-span-7">
            <p className="text-2xl font-semibold uppercase tracking-[-0.01em] text-[#D7E2EA] sm:text-3xl lg:text-4xl">
              {SITE_META.tagline}
            </p>
            <p className="max-w-xl text-base font-light leading-relaxed text-[#D7E2EA]/72 sm:text-lg">
              Building a strong engineering foundation one real project at a time
              across web development, software, systems, and APIs.
            </p>
          </motion.div>

          <motion.div
            {...fadeUp(0.32)}
            className="flex flex-col gap-3.5 sm:flex-row sm:items-center lg:col-span-5 lg:justify-end"
          >
            <ContactButton
              href="#work"
              label="Explore Work"
              size="lg"
              className="w-full sm:w-auto"
            />
            <LiveProjectButton
              href={SITE_META.githubUrl}
              label="GitHub"
              projectName="Shriyansh Soni GitHub Profile"
              className="w-full sm:w-auto"
            />
          </motion.div>
        </div>
      </div>

      {/* Bottom Scroll Cue */}
      <motion.div
        {...fadeUp(0.38)}
        className="relative z-20 mx-auto flex w-full max-w-[1440px] items-center justify-between px-5 pb-7 text-[11px] uppercase tracking-[0.22em] text-[#D7E2EA]/55 sm:px-8 sm:pb-9 lg:px-14"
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
