"use client";

import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import type { JSX } from "react";

interface ContactButtonProps {
  readonly href?: string;
  readonly label?: string;
  readonly className?: string;
  readonly size?: "md" | "lg";
}

/**
 * Prominent gradient pill button for Contact Me actions across the portfolio.
 */
export function ContactButton({
  href = "#contact",
  label = "Contact Me",
  className = "",
  size = "lg",
}: ContactButtonProps): JSX.Element {
  const sizeClasses =
    size === "lg"
      ? "px-7 py-3.5 text-sm sm:px-9 sm:py-4 sm:text-base"
      : "px-6 py-3 text-sm";

  return (
    <motion.a
      href={href}
      aria-label={label}
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: "spring", stiffness: 360, damping: 26 }}
      className={`group relative inline-flex items-center justify-center gap-2.5 overflow-hidden rounded-full bg-gradient-to-r from-[#646973] via-[#9BAAB5] to-[#BBCCD7] font-semibold uppercase tracking-[0.12em] text-[#0C0C0C] shadow-[0_12px_36px_rgba(187,204,215,0.16)] transition-shadow duration-300 hover:shadow-[0_16px_48px_rgba(187,204,215,0.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7E2EA] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0C0C0C] ${sizeClasses} ${className}`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
      />
      <span className="relative z-10">{label}</span>
      <ArrowUpRight
        aria-hidden="true"
        className="relative z-10 h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
        strokeWidth={2.2}
      />
    </motion.a>
  );
}
