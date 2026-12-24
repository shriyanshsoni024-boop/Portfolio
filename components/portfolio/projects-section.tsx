"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { useRef, type JSX } from "react";
import { PROJECTS, type ProjectItem } from "@/lib/portfolio-data";
import { LiveProjectButton } from "@/components/ui/live-project-button";
import { SmartImage } from "@/components/ui/smart-image";
import { ViewportReveal } from "@/components/ui/viewport-reveal";

function StickyProjectCard({
  project,
  index,
  total,
}: {
  readonly project: ProjectItem;
  readonly index: number;
  readonly total: number;
}): JSX.Element {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    offset: ["start start", "end start"],
  });

  // Subtle depth scale down as subsequent cards stack over this card
  const targetScale = 1 - (total - 1 - index) * 0.04;
  const scale = useTransform(scrollYProgress, [0, 1], [1, targetScale]);
  const dimOpacity = useTransform(scrollYProgress, [0, 1], [1, 0.86]);

  const topOffsetClass =
    index === 0
      ? "top-16 sm:top-20"
      : index === 1
        ? "top-20 sm:top-28"
        : "top-24 sm:top-36";

  return (
    <div
      ref={wrapperRef}
      className={`sticky ${topOffsetClass} pb-12 sm:pb-16 lg:pb-24`}
    >
      <motion.article
        style={shouldReduceMotion ? undefined : { scale, opacity: dimOpacity }}
        className="origin-top rounded-[2rem] border border-[#D7E2EA]/18 bg-[#121417] p-5 shadow-[0_-20px_60px_rgba(0,0,0,0.45)] sm:rounded-[2.5rem] sm:p-8 lg:rounded-[3rem] lg:p-10 will-change-transform"
      >
        {/* Header Row */}
        <div className="mb-6 flex flex-col gap-5 border-b border-[#D7E2EA]/12 pb-6 sm:mb-8 sm:flex-row sm:items-end sm:justify-between sm:pb-7">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:gap-6">
            <span className="text-4xl font-black leading-none tracking-[-0.04em] text-[#D7E2EA]/30 sm:text-6xl lg:text-7xl">
              {project.index}
            </span>

            <div className="space-y-1">
              <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#BBCCD7]/70 sm:text-sm">
                {project.category}
              </p>
              <h3 className="text-2xl font-extrabold uppercase leading-tight tracking-[-0.02em] text-[#D7E2EA] sm:text-4xl lg:text-5xl">
                {project.title}
              </h3>
            </div>
          </div>

          <LiveProjectButton
            href={project.href}
            projectName={project.title}
            className="w-fit shrink-0"
          />
        </div>

        {/* Three-Image Editorial Grid: Two Stacked Left + One Taller Right */}
        <div className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-12">
          {/* Narrower Left Column */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:col-span-5 md:grid-cols-1">
            <div className="group relative aspect-[16/10] overflow-hidden rounded-2xl border border-[#D7E2EA]/12 bg-[#0C0C0C] sm:rounded-3xl">
              <SmartImage
                src={project.images.topLeft.src}
                fallbackSrc={project.images.topLeft.fallbackSrc}
                alt={project.images.topLeft.alt}
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
            </div>

            <div className="group relative aspect-[16/10] overflow-hidden rounded-2xl border border-[#D7E2EA]/12 bg-[#0C0C0C] sm:rounded-3xl">
              <SmartImage
                src={project.images.bottomLeft.src}
                fallbackSrc={project.images.bottomLeft.fallbackSrc}
                alt={project.images.bottomLeft.alt}
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
            </div>
          </div>

          {/* Wider Taller Right Column */}
          <div className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-[#D7E2EA]/12 bg-[#0C0C0C] sm:rounded-3xl md:col-span-7 md:aspect-auto md:min-h-[380px] lg:min-h-[460px]">
            <SmartImage
              src={project.images.right.src}
              fallbackSrc={project.images.right.fallbackSrc}
              alt={project.images.right.alt}
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
          </div>
        </div>
      </motion.article>
    </div>
  );
}

/**
 * Dark rounded-top Projects section housing sticky, scroll-stacking cards.
 * Uses overflow-x-clip on ancestors so position: sticky works natively.
 */
export function ProjectsSection(): JSX.Element {
  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="relative z-20 -mt-10 w-full rounded-t-[2.5rem] bg-[#0C0C0C] pb-16 pt-20 text-[#D7E2EA] sm:-mt-14 sm:rounded-t-[3.5rem] sm:pb-24 sm:pt-28 lg:-mt-16 lg:rounded-t-[4.5rem] lg:pt-36 scroll-mt-10"
    >
      <div className="mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-14">
        <ViewportReveal className="mb-14 text-center sm:mb-20 lg:mb-24">
          <h2
            id="projects-heading"
            className="text-gradient-steel-x text-[clamp(3.2rem,10vw,8.8rem)] font-black uppercase leading-[0.88] tracking-[-0.03em]"
          >
            Project
          </h2>
        </ViewportReveal>

        <div className="relative flex flex-col">
          {PROJECTS.map((project, index) => (
            <StickyProjectCard
              key={project.index}
              project={project}
              index={index}
              total={PROJECTS.length}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
