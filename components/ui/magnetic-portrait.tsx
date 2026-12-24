"use client";

import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { useEffect, useRef, useState, type JSX, type PointerEvent } from "react";
import { SmartImage } from "@/components/ui/smart-image";

interface MagneticPortraitProps {
  readonly src: string;
  readonly fallbackSrc: string;
  readonly alt: string;
  readonly className?: string;
  readonly maxOffset?: number;
}

/**
 * Centered hero cutout portrait with a restrained magnetic pointer drift
 * enabled exclusively on fine-pointer hover devices without reduced-motion.
 */
export function MagneticPortrait({
  src,
  fallbackSrc,
  alt,
  className = "",
  maxOffset = 18,
}: MagneticPortraitProps): JSX.Element {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const [canHover, setCanHover] = useState(false);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const rawRotate = useMotionValue(0);

  const x = useSpring(rawX, { stiffness: 150, damping: 22, mass: 0.6 });
  const y = useSpring(rawY, { stiffness: 150, damping: 22, mass: 0.6 });
  const rotate = useSpring(rawRotate, { stiffness: 140, damping: 24, mass: 0.6 });

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setCanHover(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!canHover || shouldReduceMotion || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const normX = Math.max(-1, Math.min(1, (event.clientX - centerX) / (rect.width / 2)));
    const normY = Math.max(-1, Math.min(1, (event.clientY - centerY) / (rect.height / 2)));

    rawX.set(normX * maxOffset);
    rawY.set(normY * (maxOffset * 0.7));
    rawRotate.set(normX * 2.2);
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
    rawRotate.set(0);
  };

  return (
    <motion.div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 36, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.95, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className={`relative mx-auto flex items-end justify-center select-none ${className}`}
    >
      <motion.div
        style={canHover && !shouldReduceMotion ? { x, y, rotate } : undefined}
        className="relative w-full will-change-transform"
      >
        <SmartImage
          src={src}
          fallbackSrc={fallbackSrc}
          alt={alt}
          priority
          className="mx-auto h-auto max-h-[54vh] w-auto object-contain object-bottom drop-shadow-[0_28px_60px_rgba(0,0,0,0.75)] sm:max-h-[60vh] lg:max-h-[68vh]"
        />
        {/* Soft vignette grounding the cutout cleanly into the #0C0C0C hero base */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0C0C0C] via-[#0C0C0C]/55 to-transparent"
        />
      </motion.div>
    </motion.div>
  );
}
