"use client";

import { Code2, Layers, Sparkles, Terminal } from "lucide-react";
import type { JSX } from "react";
import { LiveProjectButton } from "@/components/ui/live-project-button";
import { ViewportReveal } from "@/components/ui/viewport-reveal";
import { SELECTED_PROJECTS, SITE_META } from "@/lib/portfolio-data";

/**
 * Dark rounded-top Selected Work section showcasing only real repository work
 * (this portfolio) plus an honest Future Builds card with zero fictional projects.
 */
export function SelectedWorkSection(): JSX.Element {
  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="relative z-20 -mt-10 w-full rounded-t-[2.5rem] bg-[#0C0C0C] pb-20 pt-20 text-[#D7E2EA] sm:-mt-14 sm:rounded-t-[3.5rem] sm:pb-24 sm:pt-28 lg:-mt-16 lg:rounded-t-[4.5rem] lg:pt-36 scroll-mt-10"
    >
      <div className="mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-14">
        <ViewportReveal className="mb-14 text-center sm:mb-20 lg:mb-24">
          <p className="mb-4 text-xs font-medium uppercase tracking-[0.26em] text-[#BBCCD7]/70 sm:text-sm">
            Selected Work
          </p>
          <h2
            id="work-heading"
            className="text-gradient-steel-x text-[clamp(2.8rem,9vw,8rem)] font-black uppercase leading-[0.88] tracking-[-0.03em]"
          >
            Selected Work
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-base font-light leading-relaxed text-[#D7E2EA]/70 sm:text-lg">
            Real builds only — documented transparently as I learn and ship
            projects throughout my B.Tech journey.
          </p>
        </ViewportReveal>

        {/* Verified Project Cards */}
        <div className="flex flex-col gap-8">
          {SELECTED_PROJECTS.map((project) => (
            <ViewportReveal key={project.index}>
              <article className="rounded-[2rem] border border-[#D7E2EA]/16 bg-[#121417] p-6 sm:rounded-[2.5rem] sm:p-9 lg:rounded-[3rem] lg:p-12">
                <div className="mb-7 flex flex-col gap-5 border-b border-[#D7E2EA]/12 pb-7 sm:flex-row sm:items-end sm:justify-between">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:gap-6">
                    <span className="text-4xl font-black leading-none tracking-[-0.04em] text-[#D7E2EA]/30 sm:text-6xl lg:text-7xl">
                      {project.index}
                    </span>

                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BBCCD7]/30 bg-[#BBCCD7]/10 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-[#BBCCD7]">
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 rounded-full bg-[#BBCCD7]"
                          />
                          {project.status}
                        </span>
                        <span className="text-xs font-medium uppercase tracking-[0.2em] text-[#D7E2EA]/55">
                          {project.category} · {project.timeline}
                        </span>
                      </div>

                      <h3 className="text-2xl font-extrabold uppercase leading-tight tracking-[-0.02em] text-[#D7E2EA] sm:text-4xl lg:text-5xl">
                        {project.title}
                      </h3>
                    </div>
                  </div>

                  <LiveProjectButton
                    href={project.repoUrl}
                    label="View Source"
                    projectName={`${project.title} GitHub repository`}
                    className="w-fit shrink-0"
                  />
                </div>

                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
                  {/* Narrative & Stack */}
                  <div className="flex flex-col justify-between gap-8 lg:col-span-6">
                    <p className="text-base font-light leading-relaxed text-[#D7E2EA]/80 sm:text-lg lg:text-xl">
                      {project.summary}
                    </p>

                    <div className="space-y-3">
                      <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#D7E2EA]/50">
                        Built With
                      </p>
                      <ul className="flex flex-wrap gap-2">
                        {project.stack.map((tech) => (
                          <li
                            key={tech}
                            className="rounded-full border border-[#D7E2EA]/16 bg-[#0C0C0C] px-4 py-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[#D7E2EA]/85"
                          >
                            {tech}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Clean Developer Spec Overview Card (no fake imagery) */}
                  <div className="flex flex-col justify-between rounded-3xl border border-[#D7E2EA]/12 bg-[#0C0C0C] p-6 sm:p-7 lg:col-span-6">
                    <div className="flex items-center justify-between border-b border-[#D7E2EA]/10 pb-4 text-[11px] uppercase tracking-[0.2em] text-[#D7E2EA]/55">
                      <span className="inline-flex items-center gap-2">
                        <Terminal className="h-3.5 w-3.5 text-[#BBCCD7]" aria-hidden="true" />
                        Repository Overview
                      </span>
                      <span>Active</span>
                    </div>

                    <div className="grid grid-cols-1 gap-4 py-6 sm:grid-cols-2">
                      <div className="rounded-2xl border border-[#D7E2EA]/10 bg-[#121417]/70 p-4">
                        <Code2 className="mb-2 h-4 w-4 text-[#BBCCD7]" aria-hidden="true" />
                        <p className="text-[11px] uppercase tracking-[0.18em] text-[#D7E2EA]/50">
                          Architecture
                        </p>
                        <p className="mt-1 text-sm font-semibold text-[#D7E2EA]">
                          Next.js App Router
                        </p>
                      </div>
                      <div className="rounded-2xl border border-[#D7E2EA]/10 bg-[#121417]/70 p-4">
                        <Layers className="mb-2 h-4 w-4 text-[#BBCCD7]" aria-hidden="true" />
                        <p className="text-[11px] uppercase tracking-[0.18em] text-[#D7E2EA]/50">
                          Accessibility
                        </p>
                        <p className="mt-1 text-sm font-semibold text-[#D7E2EA]">
                          Reduced-Motion Ready
                        </p>
                      </div>
                    </div>

                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="truncate text-xs uppercase tracking-[0.14em] text-[#BBCCD7]/80 transition-colors hover:text-[#D7E2EA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7E2EA]"
                    >
                      github.com/shriyanshsoni024-boop/portfolio ↗
                    </a>
                  </div>
                </div>
              </article>
            </ViewportReveal>
          ))}

          {/* Honest Future Builds Card */}
          <ViewportReveal delay={0.08}>
            <div className="rounded-[2rem] border border-dashed border-[#D7E2EA]/22 bg-[#0C0C0C] p-6 sm:rounded-[2.5rem] sm:p-9 lg:p-11">
              <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                <div className="max-w-2xl space-y-3">
                  <div className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.22em] text-[#BBCCD7]/75">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Currently Building &amp; Future Builds</span>
                  </div>
                  <h3 className="text-xl font-bold uppercase tracking-[-0.01em] text-[#D7E2EA] sm:text-2xl lg:text-3xl">
                    More real projects coming next.
                  </h3>
                  <p className="text-sm font-light leading-relaxed text-[#D7E2EA]/70 sm:text-base">
                    No fake client work or placeholder case studies here. As I
                    build projects in web development, backend APIs, Linux /
                    systems, and AI / ML during {SITE_META.journeyRange}, they
                    will be documented here with live links and source code.
                  </p>
                </div>

                <LiveProjectButton
                  href={SITE_META.githubUrl}
                  label="Follow on GitHub"
                  projectName="Shriyansh Soni GitHub"
                  className="w-fit shrink-0"
                />
              </div>
            </div>
          </ViewportReveal>
        </div>
      </div>
    </section>
  );
}
