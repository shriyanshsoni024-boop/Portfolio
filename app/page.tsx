import type { JSX } from "react";
import { Navbar } from "@/components/navbar";
import { About } from "@/components/about";
import { WhatIBuild } from "@/components/what-i-build";
import { SelectedWork } from "@/components/selected-work";
import { Journey } from "@/components/journey";
import { CurrentlyExploring } from "@/components/currently-exploring";
import { Contact } from "@/components/contact";
import { Footer } from "@/components/footer";
import { CustomCursor } from "@/components/custom-cursor";
import { MagneticButton } from "@/components/magnetic-button";
import { Marquee } from "@/components/marquee";

export default function Home(): JSX.Element {
  return (
    <>
      <CustomCursor />
      <Navbar />
      <div className="relative flex min-h-screen min-h-[100dvh] w-full flex-col justify-between bg-[#0A0A0A] text-[#F5F5F5]">
        {/* Top Editorial Status Bar */}
        <header className="w-full border-b border-[#242424]">
          <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-4 sm:px-8 sm:py-5 lg:px-12">
            <div className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-[#8A8A8A] sm:text-xs">
              <span className="h-1.5 w-1.5 rounded-full bg-[#8A8A8A]" aria-hidden="true" />
              <span>PORTFOLIO // V1.0</span>
            </div>
            <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#8A8A8A] sm:text-xs">
              <span>2026 — 2ND YEAR</span>
            </div>
          </div>
        </header>

        {/* Hero Section */}
        <main className="flex flex-1 flex-col justify-center py-12 sm:py-16 md:py-24">
          <section
            aria-label="Hero Introduction"
            className="mx-auto flex w-full max-w-7xl flex-col px-6 sm:px-8 lg:px-12"
          >
            {/* Eyebrow */}
            <p className="animate-hero-eyebrow font-mono text-xs uppercase tracking-[0.28em] text-[#8A8A8A] sm:text-sm">
              HI, I&apos;M
            </p>

            {/* Large Responsive Name */}
            <h1 className="animate-hero-title mt-2 text-[clamp(2.5rem,13vw,12rem)] font-bold uppercase leading-[0.88] tracking-[-0.04em] text-[#F5F5F5] select-none">
              SHRIYANSH
            </h1>

            {/* Subtle Editorial Divider */}
            <div className="animate-hero-divider my-8 w-full border-t border-[#242424] sm:my-10 md:my-12" />

            {/* Secondary Editorial Info & Actions */}
            <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-end md:gap-12">
              {/* Role & Philosophy */}
              <div className="space-y-3 md:col-span-7">
                <h2 className="animate-hero-subtitle font-mono text-xs uppercase tracking-[0.2em] text-[#8A8A8A] sm:text-sm">
                  B.TECH STUDENT &amp; DEVELOPER
                </h2>
                <p className="animate-hero-description text-xl font-light tracking-tight text-[#F5F5F5] sm:text-2xl md:text-3xl lg:text-4xl">
                  I BUILD. I LEARN. I EXPERIMENT.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="animate-hero-actions flex flex-col gap-4 sm:flex-row sm:items-center md:col-span-5 md:justify-end">
                <MagneticButton className="w-full sm:w-auto" isCta>
                  <a
                    href="#work"
                    className="inline-flex w-full items-center justify-center border border-[#F5F5F5] bg-[#F5F5F5] px-6 py-3.5 font-mono text-xs font-medium uppercase tracking-[0.15em] text-[#0A0A0A] transition-all duration-200 hover:bg-transparent hover:text-[#F5F5F5] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5F5F5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0A] sm:w-auto sm:px-8 sm:text-sm"
                  >
                    EXPLORE WORK
                  </a>
                </MagneticButton>
                <MagneticButton className="w-full sm:w-auto" isCta>
                  <a
                    href="https://github.com/shriyanshsoni024-boop"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub Profile (opens in new tab)"
                    className="group inline-flex w-full items-center justify-center gap-1.5 border border-[#242424] bg-transparent px-6 py-3.5 font-mono text-xs font-medium uppercase tracking-[0.15em] text-[#F5F5F5] transition-all duration-200 hover:border-[#8A8A8A] hover:bg-[#141414] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8A8A8A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0A] sm:w-auto sm:px-8 sm:text-sm"
                  >
                    <span>GITHUB</span>
                    <span className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                      ↗
                    </span>
                  </a>
                </MagneticButton>
              </div>
            </div>
          </section>
        </main>

        {/* Bottom Subtle Scroll Indicator Bar */}
        <footer className="w-full border-t border-[#242424]">
          <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-4 sm:px-8 sm:py-5 lg:px-12">
            <span className="hidden font-mono text-[11px] uppercase tracking-[0.2em] text-[#8A8A8A] sm:inline-block sm:text-xs">
              DEV FOLIO
            </span>

            <a
              href="#work"
              className="group inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.25em] text-[#8A8A8A] transition-colors duration-200 hover:text-[#F5F5F5] sm:text-xs"
              aria-label="Scroll down to next section"
            >
              <span>SCROLL</span>
              <span className="transition-transform duration-200 group-hover:translate-y-0.5">
                ↓
              </span>
            </a>

            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#8A8A8A] sm:text-xs">
              INDEX [01]
            </span>
          </div>
        </footer>
      </div>
      <About />
      <WhatIBuild />
      <SelectedWork />
      <Marquee />
      <Journey />
      <CurrentlyExploring />
      <Contact />
      <Footer />
    </>
  );
}
