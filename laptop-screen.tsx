"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Code2,
  CornerDownLeft,
  Mail,
  Power,
  Terminal,
} from "lucide-react";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type JSX,
  type RefObject,
} from "react";
import {
  CONTACT_CHANNELS,
  FOCUS_AREAS,
  JOURNEY_MILESTONES,
  SELECTED_PROJECTS,
  SITE_META,
} from "@/lib/portfolio-data";

export type PowerState = "off" | "booting" | "on";

export type ScreenSectionId =
  | "home"
  | "about"
  | "build"
  | "work"
  | "journey"
  | "contact";

export const SCREEN_SECTIONS: readonly {
  readonly id: ScreenSectionId;
  readonly label: string;
}[] = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "build", label: "Build" },
  { id: "work", label: "Work" },
  { id: "journey", label: "Journey" },
  { id: "contact", label: "Contact" },
] as const;

const LOGICAL_W = 760;
const LOGICAL_H = 416;

const useIsoLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

interface LaptopScreenProps {
  readonly instanceId: "compact" | "expanded";
  readonly mode: "compact" | "expanded";
  readonly powerState: PowerState;
  readonly activeSection: ScreenSectionId;
  readonly onSelectSection: (section: ScreenSectionId) => void;
  readonly onPowerOn: () => void;
  readonly scrollContainerRef: RefObject<HTMLDivElement | null>;
  readonly terminalInputRef: RefObject<HTMLInputElement | null>;
  readonly terminalInput: string;
  readonly terminalStatus: string;
  readonly onTerminalChange: (value: string) => void;
  readonly onTerminalSubmit: () => void;
  readonly onTerminalKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
}

/**
 * Functional, accessible React portfolio UI layered inside the realistic
 * Victus shell's blank screen area. Uses a fixed logical 760×416 canvas
 * scaled uniformly via ResizeObserver so nav links, typography, and controls
 * never clip, wrap, or overflow at either compact or expanded sizes.
 */
export function LaptopScreen({
  instanceId,
  mode,
  powerState,
  activeSection,
  onSelectSection,
  onPowerOn,
  scrollContainerRef,
  terminalInputRef,
  terminalInput,
  terminalStatus,
  onTerminalChange,
  onTerminalSubmit,
  onTerminalKeyDown,
}: LaptopScreenProps): JSX.Element {
  const hostRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const [scale, setScale] = useState(mode === "compact" ? 0.54 : 0.88);

  const isBooting = powerState === "booting";
  const isOff = powerState === "off";
  const isOn = powerState === "on";
  const isCompact = mode === "compact";

  useIsoLayoutEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const measure = () => {
      const w = el.getBoundingClientRect().width;
      if (w > 0) setScale(w / LOGICAL_W);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Scroll smoothly inside the mini display when active section changes
  useEffect(() => {
    if (!isOn) return;
    const container = scrollContainerRef.current;
    if (!container) return;
    const target = container.querySelector<HTMLElement>(
      `[data-screen-section="${activeSection}"]`
    );
    if (!target) return;
    container.scrollTo({
      top: target.offsetTop - 4,
      behavior: shouldReduceMotion ? "auto" : "smooth",
    });
  }, [activeSection, isOn, scrollContainerRef, shouldReduceMotion]);

  return (
    <div
      ref={hostRef}
      className={`relative h-full w-full overflow-hidden rounded-[2px] bg-[#0B0D11] ${
        isCompact ? "pointer-events-none" : ""
      }`}
    >
      {/* Scaled Logical Screen Stage */}
      <div
        style={{
          width: LOGICAL_W,
          height: LOGICAL_H,
          transform: `scale(${scale})`,
          transformOrigin: "0 0",
        }}
        className="relative flex flex-col overflow-hidden bg-[#0B0D11] text-[#D7E2EA]"
      >
        {/* Subtle diagonal glass sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-40 opacity-[0.06]"
          style={{
            background:
              "linear-gradient(124deg, rgba(255,255,255,0.45) 0%, rgba(255,255,255,0) 36%, rgba(255,255,255,0) 100%)",
          }}
        />

        {/* Powered-On Portfolio Interface */}
        <motion.div
          animate={{ opacity: isOn ? 1 : 0 }}
          transition={{ duration: shouldReduceMotion ? 0.01 : 0.35 }}
          aria-hidden={!isOn}
          className={`relative z-10 flex h-full w-full flex-col ${
            isOn && !isCompact ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          {/* Quiet glowing cyan/violet ambient waves matching Victus aesthetic */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            <motion.div
              animate={
                shouldReduceMotion || !isOn
                  ? undefined
                  : { x: [0, 14, -8, 0], opacity: [0.6, 0.85, 0.6] }
              }
              transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -bottom-24 -right-16 h-[290px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(168,85,247,0.34)_0%,rgba(56,189,248,0.16)_46%,transparent_72%)] blur-2xl"
            />
            <motion.div
              animate={
                shouldReduceMotion || !isOn
                  ? undefined
                  : { x: [0, -12, 8, 0], opacity: [0.5, 0.78, 0.5] }
              }
              transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -bottom-20 -left-16 h-[250px] w-[360px] rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.28)_0%,transparent_70%)] blur-2xl"
            />
            {/* Delicate crisp wave arcs echoing reference wallpaper */}
            <svg
              viewBox="0 0 760 416"
              fill="none"
              className="absolute inset-0 h-full w-full opacity-55"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id={`waveL-${instanceId}`} x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
                </linearGradient>
                <linearGradient id={`waveR-${instanceId}`} x1="1" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#A855F7" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#A855F7" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M-20 140 Q120 220 240 165"
                stroke={`url(#waveL-${instanceId})`}
                strokeWidth="1.6"
              />
              <path
                d="M-10 340 Q110 245 220 380"
                stroke={`url(#waveL-${instanceId})`}
                strokeWidth="1.8"
              />
              <path
                d="M520 380 Q625 220 790 120"
                stroke={`url(#waveR-${instanceId})`}
                strokeWidth="1.8"
              />
              <path
                d="M560 420 Q680 310 790 295"
                stroke={`url(#waveR-${instanceId})`}
                strokeWidth="1.4"
              />
            </svg>
          </div>

          {/* Crisp Single-Row Screen Navigation — never wraps, never clips, zero scrollbars */}
          <nav
            aria-label="Laptop screen navigation"
            className="relative z-20 flex h-[48px] shrink-0 items-center justify-between border-b border-white/[0.08] bg-[#0B0D11]/88 px-6 backdrop-blur-md"
          >
            <button
              type="button"
              onClick={() => onSelectSection("home")}
              aria-label="Laptop screen home"
              className="inline-flex items-center gap-2 whitespace-nowrap text-[14px] font-bold tracking-tight text-white transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#38BDF8]"
            >
              <Code2 className="h-[18px] w-[18px] text-[#38BDF8]" strokeWidth={2.2} />
              <span>SS</span>
            </button>

            <div className="flex items-center gap-5">
              {SCREEN_SECTIONS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectSection(item.id)}
                    aria-current={isActive ? "true" : undefined}
                    className={`relative whitespace-nowrap py-1 text-[12.5px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#38BDF8] ${
                      isActive ? "text-white" : "text-[#9BAAB5] hover:text-white"
                    }`}
                  >
                    {item.label}
                    {isActive && (
                      <motion.span
                        layoutId={`laptop-nav-underline-${instanceId}`}
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                        className="absolute inset-x-0 -bottom-[2px] h-[2px] rounded-full bg-gradient-to-r from-[#38BDF8] to-[#A855F7]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <a
              href={SITE_META.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open Shriyansh Soni GitHub in a new tab"
              className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-[#A855F7]/55 px-3.5 py-1 text-[11.5px] font-medium text-[#D7E2EA] transition-colors hover:border-[#38BDF8] hover:text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#38BDF8]"
            >
              <span>GitHub</span>
              <ArrowUpRight className="h-3 w-3 text-[#38BDF8]" />
            </a>
          </nav>

          {/* Scrollable Mini Portfolio Viewport */}
          <div
            ref={scrollContainerRef}
            tabIndex={isOn && !isCompact ? 0 : -1}
            aria-label="Interactive mini portfolio screen"
            className={`relative z-10 flex-1 scroll-smooth px-8 focus-visible:outline-none [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-white/15 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar]:w-1.5 ${
              isCompact ? "overflow-hidden" : "overflow-y-auto"
            }`}
          >
            {/* 1. HOME */}
            <div
              data-screen-section="home"
              className="flex h-[328px] flex-col items-center justify-center text-center"
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.05] px-3.5 py-1 text-[11px] font-medium text-[#BBCCD7]">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#A855F7]" />
                Portfolio · {SITE_META.academicYearLabel}
              </span>

              <h2 className="mt-4 text-[46px] font-black uppercase leading-[0.95] tracking-[-0.025em] text-white">
                Shriyansh{" "}
                <span className="bg-gradient-to-r from-[#38BDF8] via-[#818CF8] to-[#C084FC] bg-clip-text text-transparent">
                  Soni
                </span>
              </h2>

              <p className="mt-2.5 text-[19px] font-semibold text-[#E2EAF0]">
                {SITE_META.role}
              </p>

              <p className="mt-2 max-w-[420px] text-[13px] font-light leading-relaxed text-[#A3B1BD]">
                {SITE_META.tagline} Building impactful web experiences and
                exploring software, Linux/systems, and backend APIs.
              </p>

              <div className="mt-5 flex items-center justify-center gap-3.5">
                <button
                  type="button"
                  onClick={() => onSelectSection("work")}
                  className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#22D3EE] to-[#38BDF8] px-5 py-2 text-[12.5px] font-bold text-[#0B0D11] transition-transform hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <span>View Work</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onSelectSection("about")}
                  className="rounded-full border border-[#A855F7]/55 bg-white/[0.03] px-5 py-2 text-[12.5px] font-medium text-[#E2EAF0] transition-colors hover:border-[#38BDF8] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
                >
                  About Me
                </button>
              </div>

              <div className="mt-5 flex items-center gap-3 text-[#BBCCD7]">
                <a
                  href={SITE_META.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub"
                  className="rounded-lg border border-white/12 bg-white/[0.05] p-2 transition-colors hover:border-[#38BDF8] hover:text-white"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                    <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                  </svg>
                </a>
                <a
                  href={SITE_META.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className="rounded-lg border border-white/12 bg-white/[0.05] p-2 transition-colors hover:border-[#38BDF8] hover:text-white"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                  </svg>
                </a>
                <a
                  href={`mailto:${SITE_META.email}`}
                  aria-label="Email Shriyansh"
                  className="rounded-lg border border-white/12 bg-white/[0.05] p-2 transition-colors hover:border-[#38BDF8] hover:text-white"
                >
                  <Mail className="h-4 w-4" />
                </a>
              </div>
            </div>

            {/* 2. ABOUT */}
            <div data-screen-section="about" className="border-t border-white/[0.08] py-8">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#38BDF8]">
                01 // About
              </p>
              <h3 className="mt-1.5 text-[24px] font-extrabold uppercase text-white">
                About Me
              </h3>
              <p className="mt-3 max-w-[600px] text-[14px] font-light leading-relaxed text-[#B5C1CC]">
                {SITE_META.aboutCopy}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 text-[11px] text-[#D7E2EA]">
                  {SITE_META.role}
                </span>
                <span className="rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 text-[11px] text-[#D7E2EA]">
                  B.Tech {SITE_META.journeyRange}
                </span>
                <span className="rounded-full border border-[#38BDF8]/35 bg-[#38BDF8]/10 px-3 py-1 text-[11px] text-[#38BDF8]">
                  {SITE_META.academicYearLabel}
                </span>
              </div>
            </div>

            {/* 3. BUILD */}
            <div data-screen-section="build" className="border-t border-white/[0.08] py-8">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A855F7]">
                02 // Focus Areas
              </p>
              <h3 className="mt-1.5 text-[24px] font-extrabold uppercase text-white">
                What I Build
              </h3>
              <div className="mt-4 grid grid-cols-3 gap-3">
                {FOCUS_AREAS.map((area) => (
                  <div
                    key={area.index}
                    className="rounded-xl border border-white/10 bg-[#12161D]/90 p-3.5"
                  >
                    <p className="text-[10.5px] font-bold text-[#38BDF8]">{area.index}</p>
                    <p className="mt-1 text-[12.5px] font-semibold text-white">
                      {area.title}
                    </p>
                    <p className="mt-1 text-[10.5px] font-light leading-snug text-[#9BAAB5]">
                      {area.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* 4. WORK */}
            <div data-screen-section="work" className="border-t border-white/[0.08] py-8">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#38BDF8]">
                03 // Selected Work
              </p>
              <h3 className="mt-1.5 text-[24px] font-extrabold uppercase text-white">
                Real Builds Only
              </h3>
              {SELECTED_PROJECTS.map((project) => (
                <div
                  key={project.index}
                  className="mt-4 rounded-2xl border border-white/12 bg-[#12161D]/90 p-5"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#A855F7]">
                        {project.status} · {project.timeline}
                      </p>
                      <p className="mt-1 text-[19px] font-bold text-white">
                        {project.title}
                      </p>
                    </div>
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#38BDF8]/45 px-3.5 py-1.5 text-[11px] font-medium text-[#D7E2EA] transition-colors hover:bg-[#38BDF8] hover:text-[#0B0D11]"
                    >
                      <span>View Source</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  </div>
                  <p className="mt-2.5 text-[12.5px] font-light leading-relaxed text-[#9BAAB5]">
                    {project.summary}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full bg-white/[0.06] px-2.5 py-0.5 text-[10.5px] text-[#BBCCD7]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* 5. JOURNEY */}
            <div data-screen-section="journey" className="border-t border-white/[0.08] py-8">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A855F7]">
                04 // Timeline
              </p>
              <h3 className="mt-1.5 text-[24px] font-extrabold uppercase text-white">
                Journey ({SITE_META.journeyRange})
              </h3>
              <ol className="mt-4 space-y-2">
                {JOURNEY_MILESTONES.map((item) => (
                  <li
                    key={item.year}
                    className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-[12.5px] ${
                      item.status === "current"
                        ? "border-[#38BDF8]/45 bg-[#38BDF8]/10 text-white"
                        : "border-white/[0.07] bg-white/[0.02] text-[#9BAAB5]"
                    }`}
                  >
                    <span>
                      <strong className="mr-2 font-bold">{item.year}</strong>
                      {item.title}
                    </span>
                    <span className="shrink-0 text-[10.5px] uppercase tracking-wider opacity-80">
                      {item.phase}
                    </span>
                  </li>
                ))}
              </ol>
            </div>

            {/* 6. CONTACT */}
            <div data-screen-section="contact" className="border-t border-white/[0.08] py-8">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#38BDF8]">
                05 // Connect
              </p>
              <h3 className="mt-1.5 text-[24px] font-extrabold uppercase text-white">
                Contact
              </h3>
              <div className="mt-4 space-y-2">
                {CONTACT_CHANNELS.map((ch) => (
                  <a
                    key={ch.index}
                    href={ch.href}
                    target={ch.isExternal ? "_blank" : undefined}
                    rel={ch.isExternal ? "noopener noreferrer" : undefined}
                    className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#12161D]/85 px-4 py-2.5 text-[12px] text-[#D7E2EA] transition-colors hover:border-[#38BDF8]"
                  >
                    <span className="font-semibold uppercase text-white">
                      {ch.label}
                    </span>
                    <span className="truncate text-[#9BAAB5]">{ch.value}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Interactive Command Terminal Bar */}
          <div className="relative z-20 flex h-[38px] shrink-0 items-center gap-2.5 border-t border-white/[0.09] bg-[#080A0D]/95 px-5">
            <Terminal className="h-3.5 w-3.5 shrink-0 text-[#38BDF8]" aria-hidden="true" />
            <span aria-hidden="true" className="shrink-0 font-mono text-[11px] text-[#A855F7]">
              ~$
            </span>
            <input
              ref={terminalInputRef}
              type="text"
              value={terminalInput}
              onChange={(event) => onTerminalChange(event.target.value)}
              onKeyDown={onTerminalKeyDown}
              disabled={!isOn || isCompact}
              tabIndex={isOn && !isCompact ? 0 : -1}
              spellCheck={false}
              autoComplete="off"
              aria-label="Interactive laptop terminal input"
              placeholder="type about, build, work, journey, contact, help..."
              className="min-w-0 flex-1 bg-transparent font-mono text-[12px] text-white placeholder:text-[#646973] focus-visible:outline-none"
            />
            <span className="max-w-[240px] truncate font-mono text-[10.5px] text-[#38BDF8]/85">
              {terminalStatus}
            </span>
            <button
              type="button"
              onClick={onTerminalSubmit}
              aria-label="Run laptop command"
              className="shrink-0 rounded-md border border-white/15 bg-white/[0.05] p-1 text-[#D7E2EA] transition-colors hover:border-[#38BDF8] hover:text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#38BDF8]"
            >
              <CornerDownLeft className="h-3 w-3" />
            </button>
          </div>
        </motion.div>

        {/* Boot Sequence Overlay */}
        <AnimatePresence>
          {isBooting && (
            <motion.div
              key="boot-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: shouldReduceMotion ? 0.01 : 0.25 }}
              role="status"
              aria-live="polite"
              className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-5 bg-[#07080B]"
            >
              <svg viewBox="0 0 64 48" className="h-14 w-16" fill="none" aria-hidden="true">
                <defs>
                  <linearGradient
                    id={`victusBootGrad-${instanceId}`}
                    x1="0"
                    y1="0"
                    x2="64"
                    y2="48"
                  >
                    <stop offset="0%" stopColor="#38BDF8" />
                    <stop offset="100%" stopColor="#A855F7" />
                  </linearGradient>
                </defs>
                <path
                  d="M8 8L32 42L56 8H45L32 27L19 8H8Z"
                  fill={`url(#victusBootGrad-${instanceId})`}
                />
              </svg>

              <p className="font-mono text-[12px] uppercase tracking-[0.32em] text-[#BBCCD7]">
                Booting Portfolio...
              </p>

              <div className="h-[3px] w-48 overflow-hidden rounded-full bg-white/10">
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{
                    duration: shouldReduceMotion ? 0.01 : 1.05,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  style={{ originX: 0 }}
                  className="h-full w-full bg-gradient-to-r from-[#38BDF8] to-[#A855F7]"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Powered-Off Dim Screen State */}
        <AnimatePresence>
          {isOff && (
            <motion.div
              key="off-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: shouldReduceMotion ? 0.01 : 0.3 }}
              className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-3 bg-[#050608]/96"
            >
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  onPowerOn();
                }}
                aria-label="Power on laptop"
                className="pointer-events-auto group flex flex-col items-center gap-3 rounded-2xl px-6 py-5 transition-colors hover:bg-white/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-full border border-white/20 bg-white/[0.04] text-[#9BAAB5] transition-all group-hover:border-[#38BDF8] group-hover:text-white group-hover:shadow-[0_0_28px_rgba(56,189,248,0.32)]">
                  <Power className="h-6 w-6" />
                </span>
                <span className="font-mono text-[12px] uppercase tracking-[0.28em] text-[#8B95A0] transition-colors group-hover:text-[#D7E2EA]">
                  {isCompact ? "Powered Off" : "Powered Off · Click to Boot"}
                </span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
