"use client";

import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import type { JSX } from "react";

interface LiveProjectButtonProps {
  readonly href: string;
  readonly label?: string;
  readonly projectName?: string;
  readonly className?: string;
}

export const PROJECT_PILL_BUTTON_CLASS =
  "group inline-flex items-center justify-center gap-2 rounded-full border border-[#D7E2EA]/40 bg-transparent px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#D7E2EA] transition-colors duration-300 hover:border-[#D7E2EA] hover:bg-[#D7E2EA] hover:text-[#0C0C0C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7E2EA] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0C0C0C] sm:px-7 sm:py-3.5 sm:text-sm";

/**
 * Outline pill button for launching or inspecting individual project showcases.
 */
export function LiveProjectButton({
  href,
  label = "Live Project",
  projectName,
  className = "",
}: LiveProjectButtonProps): JSX.Element {
  const isExternal = href.startsWith("http");

  return (
    <motion.a
      href={href}
      target={isExternal ? "_blank" : undefined}
      rel={isExternal ? "noopener noreferrer" : undefined}
      aria-label={projectName ? `${label}: ${projectName}` : label}
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: "spring", stiffness: 360, damping: 26 }}
      className={`${PROJECT_PILL_BUTTON_CLASS} ${className}`}
    >
      <span>{label}</span>
      <ArrowUpRight
        aria-hidden="true"
        className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
        strokeWidth={2}
      />
    </motion.a>
  );
}
