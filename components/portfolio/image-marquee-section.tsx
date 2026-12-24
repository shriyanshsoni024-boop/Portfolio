"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { useRef, type JSX } from "react";
import {
  MARQUEE_ROW_ONE,
  MARQUEE_ROW_TWO,
  type PortfolioImage,
} from "@/lib/portfolio-data";
import { SmartImage } from "@/components/ui/smart-image";

function MarqueeTile({
  image,
}: {
  readonly image: PortfolioImage;
}): JSX.Element {
  return (
    <div className="group relative h-[150px] w-[220px] shrink-0 overflow-hidden rounded-2xl border border-[#D7E2EA]/10 bg-[#141619] sm:h-[190px] sm:w-[290px] sm:rounded-3xl lg:h-[230px] lg:w-[350px]">
      <SmartImage
        src={image.src}
        fallbackSrc={image.fallbackSrc}
        alt={image.alt}
        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0C0C0C]/35 via-transparent to-transparent opacity-60"
      />
    </div>
  );
}

/**
 * Dual-row scroll-linked image marquee moving in opposite horizontal directions.
 * Uses passive scroll progress mapped smoothly through Framer Motion springs.
 */
export function ImageMarqueeSection(): JSX.Element {
  const sectionRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 26,
    restDelta: 0.001,
  });

  const rowOneX = useTransform(smoothProgress, [0, 1], ["0%", "-18%"]);
  const rowTwoX = useTransform(smoothProgress, [0, 1], ["-18%", "0%"]);

  const rowOneLoop = [...MARQUEE_ROW_ONE, ...MARQUEE_ROW_ONE];
  const rowTwoLoop = [...MARQUEE_ROW_TWO, ...MARQUEE_ROW_TWO];

  return (
    <section
      ref={sectionRef}
      aria-label="3D Work Showcase"
      className="relative w-full overflow-x-clip bg-[#0C0C0C] py-10 sm:py-14 lg:py-20"
    >
      <div className="flex flex-col gap-3 sm:gap-4">
        {/* Row 1 — moves left on scroll */}
        <motion.div
          style={shouldReduceMotion ? undefined : { x: rowOneX }}
          className="flex w-max gap-3 px-3 will-change-transform sm:gap-4 sm:px-4"
        >
          {rowOneLoop.map((image, idx) => (
            <MarqueeTile key={`r1-${idx}`} image={image} />
          ))}
        </motion.div>

        {/* Row 2 — moves right on scroll */}
        <motion.div
          style={shouldReduceMotion ? undefined : { x: rowTwoX }}
          className="flex w-max gap-3 px-3 will-change-transform sm:gap-4 sm:px-4"
        >
          {rowTwoLoop.map((image, idx) => (
            <MarqueeTile key={`r2-${idx}`} image={image} />
          ))}
        </motion.div>
      </div>
    </section>
  );
}
