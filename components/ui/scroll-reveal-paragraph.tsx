"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useRef, type JSX } from "react";

interface ScrollRevealParagraphProps {
  readonly text: string;
  readonly className?: string;
}

interface RevealCharProps {
  readonly char: string;
  readonly progress: MotionValue<number>;
  readonly start: number;
  readonly end: number;
}

function RevealChar({
  char,
  progress,
  start,
  end,
}: RevealCharProps): JSX.Element {
  const opacity = useTransform(progress, [start, end], [0.16, 1]);

  return (
    <motion.span style={{ opacity }} className="inline">
      {char}
    </motion.span>
  );
}

/**
 * Character-by-character scroll-linked paragraph reveal.
 * Words wrap naturally without splitting mid-word across lines.
 * Falls back immediately to full opacity when prefers-reduced-motion is enabled.
 */
export function ScrollRevealParagraph({
  text,
  className = "",
}: ScrollRevealParagraphProps): JSX.Element {
  const containerRef = useRef<HTMLParagraphElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 0.85", "end 0.42"],
  });

  if (shouldReduceMotion) {
    return <p className={className}>{text}</p>;
  }

  const words = text.split(" ");
  const totalChars = text.length;
  const wordEntries = words.reduce<Array<{ word: string; start: number }>>(
    (acc, word) => {
      const prev = acc[acc.length - 1];
      const start = prev ? prev.start + prev.word.length + 1 : 0;
      acc.push({ word, start });
      return acc;
    },
    []
  );

  return (
    <p ref={containerRef} aria-label={text} className={className}>
      {wordEntries.map(({ word, start: wordStart }, wordIdx) => (
        <span
          key={`${word}-${wordIdx}`}
          aria-hidden="true"
          className="inline-block whitespace-nowrap"
        >
          {Array.from(word).map((char, charIdx) => {
            const globalIdx = wordStart + charIdx;
            const start = globalIdx / totalChars;
            const end = Math.min(1, start + 1 / Math.max(totalChars * 0.16, 10));

            return (
              <RevealChar
                key={`${wordIdx}-${charIdx}`}
                char={char}
                progress={scrollYProgress}
                start={start}
                end={end}
              />
            );
          })}
          {wordIdx < wordEntries.length - 1 ? <span>&nbsp;</span> : null}
        </span>
      ))}
    </p>
  );
}
