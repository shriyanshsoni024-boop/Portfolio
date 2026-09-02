import type { JSX } from "react";
import { ScrollReveal } from "@/components/scroll-reveal";

interface FooterLink {
  readonly label: string;
  readonly href: string;
}

const FOOTER_LINKS: readonly FooterLink[] = [
  { label: "WORK", href: "#work" },
  { label: "ABOUT", href: "#about" },
  { label: "JOURNEY", href: "#journey" },
  { label: "CONTACT", href: "#contact" },
] as const;

export function Footer(): JSX.Element {
  return (
    <footer className="w-full border-t border-[#242424] bg-[#0A0A0A] text-[#F5F5F5]">
      <div className="mx-auto flex w-full max-w-7xl flex-col px-5 py-12 sm:px-8 sm:py-16 lg:px-12">
        <ScrollReveal>
          {/* Top Frame Indicator & Return Cue */}
          <div className="mb-8 flex items-center justify-between border-b border-[#242424] pb-4 font-mono text-[10px] uppercase tracking-[0.25em] text-[#8A8A8A] sm:text-xs">
            <div className="flex items-center gap-2">
              <span className="select-none font-mono text-[10px] text-[#242424] sm:text-xs">+</span>
              <span className="h-1.5 w-1.5 rounded-full bg-[#8A8A8A]" aria-hidden="true" />
              <span>CLOSING FRAME // 2026</span>
            </div>
            <div className="flex items-center gap-3">
              <a
                href="#"
                className="group inline-flex items-center gap-1.5 text-[#8A8A8A] transition-colors duration-200 hover:text-[#F5F5F5] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F5F5F5]"
                aria-label="Return to top of page"
              >
                <span>BACK TO TOP</span>
                <span className="transition-transform duration-200 group-hover:-translate-y-0.5">
                  ↑
                </span>
              </a>
              <span className="select-none font-mono text-[10px] text-[#242424] sm:text-xs">+</span>
            </div>
          </div>

          {/* Identity & Navigation */}
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-baseline">
            {/* Primary Identity */}
            <div className="space-y-1.5">
              <a
                href="#"
                className="font-mono text-xs font-semibold uppercase tracking-[0.25em] text-[#F5F5F5] transition-colors duration-200 hover:text-[#8A8A8A] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F5F5F5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0A] sm:text-sm"
                aria-label="Shriyansh — Return to top of page"
              >
                SHRIYANSH
              </a>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#8A8A8A]">
                B.TECH STUDENT &amp; DEVELOPER
              </p>
            </div>

            {/* Navigation Links */}
            <nav aria-label="Footer Navigation" className="flex flex-wrap items-center gap-5 sm:gap-8">
              {FOOTER_LINKS.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="font-mono text-xs uppercase tracking-[0.2em] text-[#8A8A8A] transition-colors duration-200 hover:text-[#F5F5F5] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F5F5F5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0A]"
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </div>

          {/* Divider */}
          <div className="my-8 w-full border-t border-[#242424] sm:my-10" />

          {/* Bottom Metadata */}
          <div className="flex flex-col justify-between gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-[#8A8A8A] sm:flex-row sm:items-center sm:text-xs">
            <div className="flex items-center gap-2">
              <span className="select-none font-mono text-[10px] text-[#242424]">+</span>
              <span>© 2026 SHRIYANSH</span>
            </div>
            <span className="hidden text-[#242424] sm:inline-block">/</span>
            <span>BUILT WITH NEXT.JS</span>
            <span className="hidden text-[#242424] sm:inline-block">/</span>
            <div className="flex items-center gap-2">
              <span>2025 — 2029</span>
              <span className="select-none font-mono text-[10px] text-[#242424]">+</span>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </footer>
  );
}
