"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { useRef, type JSX } from "react";
import { ABOUT_COPY, ABOUT_DECOR_ASSETS } from "@/lib/portfolio-data";
import { ContactButton } from "@/components/ui/contact-button";
import { ScrollRevealParagraph } from "@/components/ui/scroll-reveal-paragraph";
import { SmartImage } from "@/components/ui/smart-image";
import { ViewportReveal } from "@/components/ui/viewport-reveal";

/**
 * Centered near-full-screen About section featuring character-by-character
 * scroll reveal copy and four corner 3D decorative assets with subtle parallax.
 */
export function AboutSection(): JSX.Element {
  const sectionRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const topParallaxY = useTransform(scrollYProgress, [0, 1], [36, -36]);
  const bottomParallaxY = useTransform(scrollYProgress, [0, 1], [-28, 28]);

  return (
    <section
      ref={sectionRef}
      id="about"
      aria-labelledby="about-heading"
      className="relative flex min-h-[92dvh] w-full items-center justify-center overflow-x-clip bg-[#0C0C0C] px-5 py-24 sm:px-8 sm:py-32 lg:px-14 lg:py-40 scroll-mt-10"
    >
      {/* Decorative Corner 3D Assets — kept clear of centered copy */}
      <motion.div
        aria-hidden="true"
        style={shouldReduceMotion ? undefined : { y: topParallaxY }}
        className="pointer-events-none absolute left-[-24px] top-12 z-0 h-28 w-28 overflow-hidden rounded-full opacity-55 [mask-image:radial-gradient(circle,black_62%,transparent_100%)] sm:left-6 sm:top-16 sm:h-36 sm:w-36 sm:opacity-75 lg:left-14 lg:top-20 lg:h-52 lg:w-52 lg:opacity-95 will-change-transform"
      >
        <SmartImage
          src={ABOUT_DECOR_ASSETS.moon.src}
          fallbackSrc={ABOUT_DECOR_ASSETS.moon.fallbackSrc}
          alt={ABOUT_DECOR_ASSETS.moon.alt}
          className="h-full w-full object-cover mix-blend-lighten"
        />
      </motion.div>

      <motion.div
        aria-hidden="true"
        style={shouldReduceMotion ? undefined : { y: bottomParallaxY }}
        className="pointer-events-none absolute right-[-18px] top-10 z-0 h-24 w-24 overflow-hidden rounded-full opacity-50 [mask-image:radial-gradient(circle,black_60%,transparent_100%)] sm:right-6 sm:top-16 sm:h-36 sm:w-36 sm:opacity-75 lg:right-14 lg:top-24 lg:h-52 lg:w-52 lg:opacity-95 will-change-transform"
      >
        <SmartImage
          src={ABOUT_DECOR_ASSETS.object.src}
          fallbackSrc={ABOUT_DECOR_ASSETS.object.fallbackSrc}
          alt={ABOUT_DECOR_ASSETS.object.alt}
          className="h-full w-full object-cover mix-blend-lighten"
        />
      </motion.div>

      <motion.div
        aria-hidden="true"
        style={shouldReduceMotion ? undefined : { y: bottomParallaxY }}
        className="pointer-events-none absolute bottom-12 left-[-20px] z-0 h-24 w-24 overflow-hidden rounded-full opacity-50 [mask-image:radial-gradient(circle,black_60%,transparent_100%)] sm:bottom-16 sm:left-8 sm:h-36 sm:w-36 sm:opacity-75 lg:bottom-24 lg:left-16 lg:h-52 lg:w-52 lg:opacity-95 will-change-transform"
      >
        <SmartImage
          src={ABOUT_DECOR_ASSETS.lego.src}
          fallbackSrc={ABOUT_DECOR_ASSETS.lego.fallbackSrc}
          alt={ABOUT_DECOR_ASSETS.lego.alt}
          className="h-full w-full object-cover mix-blend-lighten"
        />
      </motion.div>

      <motion.div
        aria-hidden="true"
        style={shouldReduceMotion ? undefined : { y: topParallaxY }}
        className="pointer-events-none absolute bottom-10 right-[-20px] z-0 h-28 w-28 overflow-hidden rounded-full opacity-55 [mask-image:radial-gradient(circle,black_58%,transparent_100%)] sm:bottom-16 sm:right-8 sm:h-36 sm:w-36 sm:opacity-75 lg:bottom-24 lg:right-16 lg:h-56 lg:w-56 lg:opacity-95 will-change-transform"
      >
        <SmartImage
          src={ABOUT_DECOR_ASSETS.group.src}
          fallbackSrc={ABOUT_DECOR_ASSETS.group.fallbackSrc}
          alt={ABOUT_DECOR_ASSETS.group.alt}
          className="h-full w-full object-cover mix-blend-lighten"
        />
      </motion.div>

      {/* Center Editorial Content with soft backdrop safety on small screens */}
      <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center text-center">
        <ViewportReveal>
          <h2
            id="about-heading"
            className="text-gradient-steel-x text-[clamp(3.2rem,9.5vw,8.5rem)] font-black uppercase leading-[0.9] tracking-[-0.03em]"
          >
            About Me
          </h2>
        </ViewportReveal>

        <div className="mt-8 rounded-3xl bg-[#0C0C0C]/55 px-3 py-2 backdrop-blur-[2px] sm:mt-12 sm:bg-transparent sm:p-0 sm:backdrop-blur-0">
          <ScrollRevealParagraph
            text={ABOUT_COPY}
            className="mx-auto max-w-3xl text-xl font-normal leading-[1.38] tracking-[-0.01em] text-[#D7E2EA] sm:text-2xl md:text-3xl lg:text-[2.15rem]"
          />
        </div>

        <ViewportReveal delay={0.12} className="mt-10 sm:mt-14">
          <ContactButton href="#contact" label="Contact Me" size="lg" />
        </ViewportReveal>
      </div>
    </section>
  );
}
