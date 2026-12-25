"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Activity,
  ArrowUpRight,
  Calendar,
  ChevronDown,
  Code2,
  Cpu,
  Images,
  Layers,
  LayoutDashboard,
  Maximize2,
  Play,
  Radio,
  Sparkles,
  Tag,
  Terminal,
  UserCheck,
  Wifi,
} from "lucide-react";
import Image from "next/image";
import { useState, type JSX } from "react";
import { ProjectGalleryModal } from "@/components/portfolio/project-gallery-modal";
import {
  LiveProjectButton,
  PROJECT_PILL_BUTTON_CLASS,
} from "@/components/ui/live-project-button";
import { ViewportReveal } from "@/components/ui/viewport-reveal";
import {
  SELECTED_PROJECTS,
  SITE_META,
  WEATHER_PROJECT,
} from "@/lib/portfolio-data";
import type { ProjectMediaItem } from "@/lib/project-media";

interface SelectedWorkSectionProps {
  readonly weatherMedia?: readonly ProjectMediaItem[];
}

const OVERVIEW_ICONS = [
  Tag,
  Activity,
  Cpu,
  Radio,
  Wifi,
  LayoutDashboard,
  UserCheck,
  Calendar,
] as const;

const ACCORDION_EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Dark rounded-top Selected Work section showcasing verified real projects:
 * 01 — Personal Portfolio (preserved exactly)
 * 02 — Smart Weather Monitoring & Analysis System (refined balanced layout)
 * Followed by the existing Future Builds card.
 */
export function SelectedWorkSection({
  weatherMedia = [],
}: SelectedWorkSectionProps): JSX.Element {
  const shouldReduceMotion = useReducedMotion();
  const [hardwareOpen, setHardwareOpen] = useState(false);
  const [contributionsOpen, setContributionsOpen] = useState(false);
  const [previewIndex, setPreviewIndex] = useState(0);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [galleryStartIndex, setGalleryStartIndex] = useState(0);

  const safePreviewIndex =
    weatherMedia.length > 0 ? Math.min(previewIndex, weatherMedia.length - 1) : 0;
  const activePreview = weatherMedia[safePreviewIndex];
  const isPreviewScreenshot = Boolean(activePreview?.zoomable);

  const openGallery = (index = safePreviewIndex) => {
    if (weatherMedia.length === 0) return;
    setGalleryStartIndex(index);
    setGalleryOpen(true);
  };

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
          {/* 01 — Personal Portfolio (Unchanged) */}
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

          {/* 02 — Smart Weather Monitoring & Analysis System (Refined Layout) */}
          <ViewportReveal delay={0.04} duration={0.55}>
            <article className="rounded-[2rem] border border-[#D7E2EA]/16 bg-[#121417] p-5 sm:rounded-[2.5rem] sm:p-8 lg:rounded-[3rem] lg:p-11">
              {/*
                Single responsive grid using `contents` on layout wrappers so:
                - Mobile (< lg): 1. Meta/Number 2. Title 3. Description 4. Image
                  5. Thumbnails 6. Actions 7. Built With 8. Hardware 9. Contributions 10. Overview
                - Desktop (lg+): Full-width Header | 45% Left / 55% Right | Full-width 4x2 Overview
              */}
              <div className="grid grid-cols-1 gap-y-6 lg:grid-cols-[minmax(0,45fr)_minmax(0,55fr)] lg:items-start lg:gap-x-9 lg:gap-y-7">
                {/* Full-width Header on desktop; splits around mobile media order via `contents` */}
                <div className="contents lg:col-span-2 lg:flex lg:flex-col lg:items-start lg:gap-5 lg:border-b lg:border-[#D7E2EA]/12 lg:pb-7 xl:flex-row xl:items-end xl:justify-between xl:gap-8">
                  {/* 1 & 2. Project Number, Metadata & Balanced Title */}
                  <div className="order-1 flex flex-col gap-3 sm:flex-row sm:items-baseline sm:gap-5 lg:min-w-0 lg:flex-1">
                    <span className="text-4xl font-black leading-none tracking-[-0.04em] text-[#D7E2EA]/30 sm:text-6xl lg:text-7xl">
                      {WEATHER_PROJECT.index}
                    </span>

                    <div className="min-w-0 space-y-2">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BBCCD7]/35 bg-[#BBCCD7]/12 px-3 py-1 text-xs font-medium uppercase tracking-[0.12em] text-[#D7E2EA]">
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 rounded-full bg-[#BBCCD7]"
                          />
                          {WEATHER_PROJECT.status}
                        </span>
                        <span className="text-xs font-medium uppercase tracking-[0.14em] text-[#BBCCD7]/80">
                          {WEATHER_PROJECT.category} · {WEATHER_PROJECT.projectTypeLabel} ·{" "}
                          {WEATHER_PROJECT.year}
                        </span>
                      </div>

                      <h3 className="text-balance text-[clamp(1.65rem,4.6vw,2.15rem)] font-extrabold uppercase leading-[1.06] tracking-[-0.02em] text-[#D7E2EA] lg:text-[clamp(1.95rem,2.45vw,2.6rem)]">
                        <span className="xl:block">Smart Weather Monitoring</span>{" "}
                        <span className="xl:block">&amp; Analysis System</span>
                      </h3>
                    </div>
                  </div>

                  {/* Action Buttons (Mobile: #6 right below thumbnails; Desktop: aligned in Header) */}
                  <div className="order-5 flex flex-wrap items-center gap-2.5 sm:gap-3 lg:shrink-0">
                    <motion.a
                      href={WEATHER_PROJECT.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`View Source: ${WEATHER_PROJECT.title} GitHub repository`}
                      whileHover={{ scale: 1.025 }}
                      whileTap={{ scale: 0.975 }}
                      transition={{ duration: 0.2, ease: ACCORDION_EASE }}
                      className={`${PROJECT_PILL_BUTTON_CLASS} h-11 px-5 py-0 text-xs sm:h-12 sm:px-6 sm:text-xs lg:text-[13px]`}
                    >
                      <span>View Source</span>
                      <ArrowUpRight
                        aria-hidden="true"
                        className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        strokeWidth={2}
                      />
                    </motion.a>

                    <motion.button
                      type="button"
                      onClick={() => openGallery(safePreviewIndex)}
                      disabled={weatherMedia.length === 0}
                      aria-label={`View Gallery: ${WEATHER_PROJECT.title}`}
                      whileHover={weatherMedia.length > 0 ? { scale: 1.025 } : undefined}
                      whileTap={weatherMedia.length > 0 ? { scale: 0.975 } : undefined}
                      transition={{ duration: 0.2, ease: ACCORDION_EASE }}
                      className="group inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full border border-[#D7E2EA] bg-[#D7E2EA] px-5 py-0 text-xs font-semibold uppercase tracking-[0.14em] text-[#0C0C0C] transition-colors duration-200 hover:border-[#BBCCD7] hover:bg-[#BBCCD7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7E2EA] focus-visible:ring-offset-2 focus-visible:ring-offset-[#121417] disabled:cursor-not-allowed disabled:opacity-45 sm:h-12 sm:px-6 lg:text-[13px]"
                    >
                      <span>View Gallery</span>
                      <Images
                        aria-hidden="true"
                        className="h-4 w-4 transition-transform duration-200 group-hover:scale-105"
                        strokeWidth={2}
                      />
                    </motion.button>

                    <motion.a
                      href={WEATHER_PROJECT.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`LinkedIn Post: ${WEATHER_PROJECT.title}`}
                      whileHover={{ scale: 1.025 }}
                      whileTap={{ scale: 0.975 }}
                      transition={{ duration: 0.2, ease: ACCORDION_EASE }}
                      className={`${PROJECT_PILL_BUTTON_CLASS} h-11 px-5 py-0 text-xs sm:h-12 sm:px-6 sm:text-xs lg:text-[13px]`}
                    >
                      <span>LinkedIn Post</span>
                      <ArrowUpRight
                        aria-hidden="true"
                        className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        strokeWidth={2}
                      />
                    </motion.a>
                  </div>
                </div>

                {/* LEFT COLUMN — 45% on desktop */}
                <div className="contents lg:col-start-1 lg:row-start-2 lg:flex lg:flex-col lg:gap-5">
                  {/* 3. Description */}
                  <p className="order-2 max-w-[56ch] text-base font-light leading-[1.7] text-[#D7E2EA]/88 sm:text-[17px]">
                    {WEATHER_PROJECT.summary}
                  </p>

                  {/* 7. Built With */}
                  <div className="order-6 space-y-2.5 lg:pt-1">
                    <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#BBCCD7]/80">
                      Built With
                    </p>
                    <ul className="flex flex-wrap gap-2">
                      {WEATHER_PROJECT.stack.map((tech) => (
                        <li
                          key={tech}
                          className="rounded-full border border-[#D7E2EA]/16 bg-[#0C0C0C] px-3.5 py-1.5 text-xs font-medium uppercase tracking-[0.12em] text-[#D7E2EA]/90 transition-colors duration-200 hover:border-[#BBCCD7]/40"
                        >
                          {tech}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* 8. Hardware Components Accordion (collapsed by default) */}
                  <div className="order-7 rounded-2xl border border-[#D7E2EA]/14 bg-[#0C0C0C]/85">
                    <button
                      type="button"
                      id="weather-hardware-trigger"
                      aria-expanded={hardwareOpen}
                      aria-controls="weather-hardware-panel"
                      onClick={() => setHardwareOpen((prev) => !prev)}
                      className="flex w-full items-center justify-between gap-4 rounded-2xl px-5 py-4 text-left transition-colors duration-200 hover:bg-[#D7E2EA]/[0.035] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7E2EA]"
                    >
                      <div className="min-w-0">
                        <span className="block text-sm font-bold uppercase tracking-[0.1em] text-[#D7E2EA]">
                          Hardware Components
                        </span>
                        <span className="mt-0.5 block text-xs text-[#BBCCD7]/75">
                          5 components · ESP32 &amp; 4 sensors
                        </span>
                      </div>

                      <ChevronDown
                        aria-hidden="true"
                        className={`h-5 w-5 shrink-0 text-[#BBCCD7] transition-transform duration-200 ${
                          hardwareOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {hardwareOpen && (
                        <motion.div
                          id="weather-hardware-panel"
                          role="region"
                          aria-labelledby="weather-hardware-trigger"
                          initial={
                            shouldReduceMotion
                              ? { opacity: 1 }
                              : { opacity: 0, height: 0 }
                          }
                          animate={
                            shouldReduceMotion
                              ? { opacity: 1 }
                              : { opacity: 1, height: "auto" }
                          }
                          exit={
                            shouldReduceMotion
                              ? { opacity: 0 }
                              : { opacity: 0, height: 0 }
                          }
                          transition={{
                            duration: shouldReduceMotion ? 0.01 : 0.28,
                            ease: ACCORDION_EASE,
                          }}
                          className="overflow-hidden"
                        >
                          <dl className="divide-y divide-[#D7E2EA]/10 border-t border-[#D7E2EA]/10 px-5 pb-4 pt-1">
                            {WEATHER_PROJECT.hardwareComponents.map((component) => (
                              <div
                                key={component.name}
                                className="flex flex-col gap-0.5 py-2.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
                              >
                                <dt className="text-sm font-semibold text-[#D7E2EA]">
                                  {component.name}
                                </dt>
                                <dd className="text-xs text-[#BBCCD7]/85 sm:text-right sm:text-sm sm:font-light">
                                  {component.role}
                                </dd>
                              </div>
                            ))}
                          </dl>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* 9. My Contributions Accordion (collapsed by default) */}
                  <div className="order-8 rounded-2xl border border-[#D7E2EA]/14 bg-[#0C0C0C]/85">
                    <button
                      type="button"
                      id="weather-contributions-trigger"
                      aria-expanded={contributionsOpen}
                      aria-controls="weather-contributions-panel"
                      onClick={() => setContributionsOpen((prev) => !prev)}
                      className="flex w-full items-center justify-between gap-4 rounded-2xl px-5 py-4 text-left transition-colors duration-200 hover:bg-[#D7E2EA]/[0.035] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7E2EA]"
                    >
                      <div className="min-w-0">
                        <span className="block text-sm font-bold uppercase tracking-[0.1em] text-[#D7E2EA]">
                          My Contributions
                        </span>
                        <span className="mt-0.5 block text-xs text-[#BBCCD7]/75">
                          {WEATHER_PROJECT.contributor} · {WEATHER_PROJECT.projectTypeLabel}
                        </span>
                      </div>

                      <ChevronDown
                        aria-hidden="true"
                        className={`h-5 w-5 shrink-0 text-[#BBCCD7] transition-transform duration-200 ${
                          contributionsOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {contributionsOpen && (
                        <motion.div
                          id="weather-contributions-panel"
                          role="region"
                          aria-labelledby="weather-contributions-trigger"
                          initial={
                            shouldReduceMotion
                              ? { opacity: 1 }
                              : { opacity: 0, height: 0 }
                          }
                          animate={
                            shouldReduceMotion
                              ? { opacity: 1 }
                              : { opacity: 1, height: "auto" }
                          }
                          exit={
                            shouldReduceMotion
                              ? { opacity: 0 }
                              : { opacity: 0, height: 0 }
                          }
                          transition={{
                            duration: shouldReduceMotion ? 0.01 : 0.28,
                            ease: ACCORDION_EASE,
                          }}
                          className="overflow-hidden"
                        >
                          <div className="border-t border-[#D7E2EA]/10 px-5 pb-4 pt-3.5">
                            <ul className="space-y-2 text-sm font-light leading-relaxed text-[#D7E2EA]/88">
                              {WEATHER_PROJECT.contributions.map((item) => (
                                <li key={item} className="flex items-start gap-2.5">
                                  <span
                                    aria-hidden="true"
                                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#BBCCD7]"
                                  />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                            <p className="mt-3.5 text-xs leading-relaxed text-[#BBCCD7]/75">
                              Academic team project — listed items reflect{" "}
                              {WEATHER_PROJECT.contributor}&rsquo;s individual
                              contributions.
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {/* RIGHT COLUMN — 55% on desktop */}
                <div className="contents lg:col-start-2 lg:row-start-2 lg:flex lg:flex-col lg:gap-3.5">
                  {/* 4. Large Main Project Image Preview */}
                  {activePreview && (
                    <button
                      type="button"
                      onClick={() => openGallery(safePreviewIndex)}
                      aria-label={`Open fullscreen gallery: ${activePreview.caption}`}
                      className="order-3 group relative aspect-video w-full overflow-hidden rounded-3xl border border-[#D7E2EA]/16 bg-[#090B0E] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7E2EA] focus-visible:ring-offset-2 focus-visible:ring-offset-[#121417]"
                    >
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.div
                          key={activePreview.id}
                          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0.2 }}
                          animate={{ opacity: 1 }}
                          exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0.2 }}
                          transition={{
                            duration: shouldReduceMotion ? 0.01 : 0.22,
                            ease: ACCORDION_EASE,
                          }}
                          className="h-full w-full"
                        >
                          {activePreview.kind === "video" ? (
                            <span className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[#090B0E] text-[#D7E2EA]">
                              <span className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-[#D7E2EA]/35 bg-[#121417] transition-transform duration-200 group-hover:scale-105">
                                <Play className="h-6 w-6 translate-x-0.5" aria-hidden="true" />
                              </span>
                              <span className="text-xs font-medium uppercase tracking-[0.16em] text-[#BBCCD7]">
                                Play Video in Gallery
                              </span>
                            </span>
                          ) : (
                            <Image
                              src={activePreview.src}
                              alt={activePreview.alt}
                              width={activePreview.width}
                              height={activePreview.height}
                              sizes="(max-width: 1024px) 100vw, 54vw"
                              loading="lazy"
                              className={`h-full w-full transition-transform duration-300 ease-out group-hover:scale-[1.03] ${
                                isPreviewScreenshot
                                  ? "object-contain p-2"
                                  : "object-cover"
                              }`}
                            />
                          )}
                        </motion.div>
                      </AnimatePresence>

                      {/* Minimal top-right fullscreen indicator & compact bottom-right counter (no captions/dark scrim) */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute right-3.5 top-3.5 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#D7E2EA]/30 bg-[#0C0C0C]/75 text-[#D7E2EA] transition-colors duration-200 group-hover:border-[#D7E2EA] group-hover:bg-[#D7E2EA] group-hover:text-[#0C0C0C]"
                      >
                        <Maximize2 className="h-4 w-4" />
                      </span>

                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-3.5 right-3.5 inline-flex items-center gap-1.5 rounded-full border border-[#D7E2EA]/25 bg-[#0C0C0C]/80 px-3 py-1 text-xs font-medium tabular-nums text-[#D7E2EA]"
                      >
                        <Images className="h-3.5 w-3.5 text-[#BBCCD7]" />
                        <span>
                          {safePreviewIndex + 1} / {weatherMedia.length}
                        </span>
                      </span>
                    </button>
                  )}

                  {/* 5. Interactive Gallery Thumbnail Strip */}
                  {weatherMedia.length > 1 && (
                    <div
                      role="group"
                      aria-label="Project media thumbnails"
                      className="order-4 -mx-1 flex gap-2.5 overflow-x-auto px-1 pb-1 sm:overflow-visible"
                    >
                      {weatherMedia.map((item, idx) => {
                        const isActive = idx === safePreviewIndex;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setPreviewIndex(idx)}
                            aria-label={`Preview slide ${idx + 1}: ${item.caption}`}
                            aria-pressed={isActive}
                            className={`relative aspect-[16/10] w-24 shrink-0 overflow-hidden rounded-xl border bg-[#090B0E] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7E2EA] focus-visible:ring-offset-2 focus-visible:ring-offset-[#121417] sm:min-w-0 sm:flex-1 ${
                              isActive
                                ? "border-[#D7E2EA] opacity-100 ring-1 ring-[#D7E2EA]/40"
                                : "border-[#D7E2EA]/16 opacity-60 hover:border-[#BBCCD7]/55 hover:opacity-100"
                            }`}
                          >
                            {item.kind === "video" ? (
                              <span className="flex h-full w-full items-center justify-center bg-[#0C0C0C] text-[#D7E2EA]">
                                <Play className="h-4 w-4 translate-x-0.5" aria-hidden="true" />
                              </span>
                            ) : (
                              <Image
                                src={item.src}
                                alt=""
                                width={item.width}
                                height={item.height}
                                sizes="(max-width: 640px) 96px, 12vw"
                                loading="lazy"
                                className="h-full w-full object-cover"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* 10. FULL-WIDTH BOTTOM PROJECT OVERVIEW (4 cols x 2 rows on desktop) */}
                <div className="order-9 border-t border-[#D7E2EA]/12 pt-6 lg:col-span-2 lg:row-start-3 lg:pt-7">
                  <div className="mb-4 flex items-center justify-between gap-4">
                    <span className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-[#BBCCD7]/85">
                      <Terminal
                        className="h-4 w-4 text-[#BBCCD7]"
                        aria-hidden="true"
                      />
                      Project Overview
                    </span>
                    <span className="text-xs font-medium tabular-nums text-[#BBCCD7]/75">
                      {WEATHER_PROJECT.year}
                    </span>
                  </div>

                  <dl className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-4">
                    {WEATHER_PROJECT.overview.map((entry, idx) => {
                      const Icon = OVERVIEW_ICONS[idx % OVERVIEW_ICONS.length];
                      return (
                        <div
                          key={entry.label}
                          className="rounded-2xl border border-[#D7E2EA]/10 bg-[#0C0C0C]/70 px-4 py-3.5 transition-colors duration-200 hover:border-[#D7E2EA]/24"
                        >
                          <dt className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.1em] text-[#BBCCD7]/80">
                            <Icon
                              className="h-3.5 w-3.5 shrink-0 text-[#BBCCD7]"
                              aria-hidden="true"
                            />
                            <span className="truncate">{entry.label}</span>
                          </dt>
                          <dd className="mt-1.5 text-sm font-semibold leading-snug text-[#D7E2EA]">
                            {entry.value}
                          </dd>
                        </div>
                      );
                    })}
                  </dl>
                </div>
              </div>
            </article>
          </ViewportReveal>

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

      <ProjectGalleryModal
        items={weatherMedia}
        isOpen={galleryOpen}
        initialIndex={galleryStartIndex}
        projectTitle={WEATHER_PROJECT.title}
        onClose={() => setGalleryOpen(false)}
      />
    </section>
  );
}
