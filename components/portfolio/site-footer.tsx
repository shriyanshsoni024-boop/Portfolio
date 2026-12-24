import { ArrowUpRight } from "lucide-react";
import type { JSX } from "react";
import { NAV_ITEMS, SITE_META } from "@/lib/portfolio-data";

/**
 * Minimal semantic footer anchored with #contact so header navigation
 * and Contact Me buttons scroll cleanly to a working destination
 * without adding a filler section.
 */
export function SiteFooter(): JSX.Element {
  return (
    <footer
      id="contact"
      aria-label="Contact and footer navigation"
      className="w-full border-t border-[#D7E2EA]/12 bg-[#0C0C0C] text-[#D7E2EA] scroll-mt-10"
    >
      <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-10 px-5 py-14 sm:px-8 sm:py-16 lg:px-14 lg:py-20">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div className="space-y-3">
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#BBCCD7]/65">
              Start a Project
            </p>
            <a
              href={`mailto:${SITE_META.email}`}
              className="group inline-flex items-center gap-3 text-gradient-steel-x text-[clamp(1.75rem,4.5vw,3.75rem)] font-bold tracking-[-0.02em] transition-opacity duration-200 hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7E2EA] focus-visible:ring-offset-4 focus-visible:ring-offset-[#0C0C0C]"
            >
              <span>{SITE_META.email}</span>
              <ArrowUpRight
                aria-hidden="true"
                className="h-7 w-7 text-[#BBCCD7] transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 sm:h-9 sm:w-9"
              />
            </a>
          </div>

          <nav
            aria-label="Footer Navigation"
            className="flex flex-wrap items-center gap-6 sm:gap-8"
          >
            {NAV_ITEMS.filter((item) => item.href !== "#contact").map(
              (item) => (
                <a
                  key={item.label}
                  href={item.href}
                  className="text-xs font-medium uppercase tracking-[0.2em] text-[#D7E2EA]/75 transition-opacity duration-200 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7E2EA] focus-visible:ring-offset-4 focus-visible:ring-offset-[#0C0C0C]"
                >
                  {item.label}
                </a>
              )
            )}
          </nav>
        </div>

        <div className="flex flex-col justify-between gap-3 border-t border-[#D7E2EA]/10 pt-6 text-xs uppercase tracking-[0.18em] text-[#D7E2EA]/45 sm:flex-row sm:items-center">
          <span>© 2026 {SITE_META.name} — 3D Creator</span>
          <a
            href="#hero"
            className="transition-colors duration-200 hover:text-[#D7E2EA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7E2EA] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0C0C0C]"
          >
            Back to top ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
