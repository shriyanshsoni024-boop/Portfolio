"use client";

import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { Maximize2, X } from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type JSX,
  type PointerEvent,
} from "react";
import { LaptopKeyboard } from "@/components/portfolio/laptop-keyboard";
import {
  LaptopScreen,
  SCREEN_SECTIONS,
  type PowerState,
  type ScreenSectionId,
} from "@/components/portfolio/laptop-screen";

const SECTION_IDS: readonly ScreenSectionId[] = SCREEN_SECTIONS.map((s) => s.id);
const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

/**
 * Interactive HP Victus 3D centerpiece with two seamless modes:
 * 1. Compact hero view: smaller sculpted 3D laptop with subtle cursor tilt & float.
 * 2. Expanded focused view: smooth enlarged dialog overlay where screen nav,
 *    scrolling, Power button, and clickable/physical keyboard are effortless to use.
 * Power button clicks stay isolated and never accidentally open or close the modal.
 */
export function HeroLaptopVisual(): JSX.Element {
  const triggerRef = useRef<HTMLDivElement>(null);
  const compactScrollRef = useRef<HTMLDivElement>(null);
  const compactInputRef = useRef<HTMLInputElement>(null);
  const expandedScrollRef = useRef<HTMLDivElement>(null);
  const expandedInputRef = useRef<HTMLInputElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const bootTimerRef = useRef<number | null>(null);
  const keyFlashTimerRef = useRef<number | null>(null);

  const shouldReduceMotion = useReducedMotion();
  const [canHover, setCanHover] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [powerState, setPowerState] = useState<PowerState>("on");
  const [activeSection, setActiveSection] = useState<ScreenSectionId>("home");
  const [terminalInput, setTerminalInput] = useState("");
  const [terminalStatus, setTerminalStatus] = useState("ready · try 'help'");
  const [activeKey, setActiveKey] = useState<string | null>(null);

  // Subtle cursor tilt for compact centerpiece only
  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rawShiftX = useMotionValue(0);
  const rawShiftY = useMotionValue(0);

  const rotateX = useSpring(rawRotateX, { stiffness: 120, damping: 20, mass: 0.7 });
  const rotateY = useSpring(rawRotateY, { stiffness: 120, damping: 20, mass: 0.7 });
  const shiftX = useSpring(rawShiftX, { stiffness: 120, damping: 20, mass: 0.7 });
  const shiftY = useSpring(rawShiftY, { stiffness: 120, damping: 20, mass: 0.7 });

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setCanHover(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    return () => {
      if (bootTimerRef.current !== null) window.clearTimeout(bootTimerRef.current);
      if (keyFlashTimerRef.current !== null)
        window.clearTimeout(keyFlashTimerRef.current);
    };
  }, []);

  const resetTilt = useCallback(() => {
    rawRotateX.set(0);
    rawRotateY.set(0);
    rawShiftX.set(0);
    rawShiftY.set(0);
  }, [rawRotateX, rawRotateY, rawShiftX, rawShiftY]);

  const openExpanded = useCallback(() => {
    resetTilt();
    setIsExpanded(true);
  }, [resetTilt]);

  const closeExpanded = useCallback(() => {
    setIsExpanded(false);
    window.setTimeout(() => triggerRef.current?.focus(), 60);
  }, []);

  // Lock page scroll and wire Escape to close the focused interactive view
  useEffect(() => {
    if (!isExpanded) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.setTimeout(() => closeButtonRef.current?.focus(), 60);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        // Let terminal input clear itself first if it has text
        if (
          document.activeElement === expandedInputRef.current &&
          terminalInput.length > 0
        ) {
          return;
        }
        event.preventDefault();
        closeExpanded();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [closeExpanded, isExpanded, terminalInput.length]);

  const flashKey = useCallback((key: string) => {
    setActiveKey(key);
    if (keyFlashTimerRef.current !== null)
      window.clearTimeout(keyFlashTimerRef.current);
    keyFlashTimerRef.current = window.setTimeout(() => setActiveKey(null), 160);
  }, []);

  const handlePowerOn = useCallback(() => {
    if (bootTimerRef.current !== null) window.clearTimeout(bootTimerRef.current);
    if (shouldReduceMotion) {
      setPowerState("on");
      setTerminalStatus("online");
      return;
    }
    setPowerState("booting");
    setTerminalStatus("booting...");
    bootTimerRef.current = window.setTimeout(() => {
      setPowerState("on");
      setTerminalStatus("online · try 'help'");
    }, 1150);
  }, [shouldReduceMotion]);

  const handlePowerToggle = useCallback(() => {
    if (powerState === "off") {
      handlePowerOn();
    } else {
      if (bootTimerRef.current !== null) window.clearTimeout(bootTimerRef.current);
      setPowerState("off");
      setActiveKey(null);
      setTerminalStatus("powered off");
    }
  }, [handlePowerOn, powerState]);

  const stepSection = useCallback(
    (delta: number) => {
      const idx = SECTION_IDS.indexOf(activeSection);
      const next =
        SECTION_IDS[(idx + delta + SECTION_IDS.length) % SECTION_IDS.length];
      setActiveSection(next);
      setTerminalStatus(`opened: ${next}`);
    },
    [activeSection]
  );

  const scrollScreenBy = useCallback(
    (amount: number) => {
      expandedScrollRef.current?.scrollBy({
        top: amount,
        behavior: shouldReduceMotion ? "auto" : "smooth",
      });
    },
    [shouldReduceMotion]
  );

  const executeCommand = useCallback(
    (raw: string) => {
      const cmd = raw.trim().toLowerCase();
      setTerminalInput("");
      if (!cmd) return;

      if (SECTION_IDS.includes(cmd as ScreenSectionId)) {
        setActiveSection(cmd as ScreenSectionId);
        setTerminalStatus(`navigated → ${cmd}`);
        return;
      }

      switch (cmd) {
        case "help":
          setTerminalStatus("cmds: home about build work journey contact clear");
          break;
        case "projects":
        case "portfolio":
          setActiveSection("work");
          setTerminalStatus("navigated → work");
          break;
        case "skills":
        case "focus":
          setActiveSection("build");
          setTerminalStatus("navigated → build");
          break;
        case "whoami":
          setActiveSection("about");
          setTerminalStatus("shriyansh soni · b.tech dev");
          break;
        case "clear":
          setTerminalStatus("cleared");
          break;
        case "power":
        case "sleep":
          handlePowerToggle();
          break;
        default:
          setTerminalStatus(`unknown: '${cmd}' (try 'help')`);
      }
    },
    [handlePowerToggle]
  );

  const handleKeyPress = useCallback(
    (key: string) => {
      flashKey(key);
      if (powerState !== "on") return;

      if (key === "Enter") {
        if (terminalInput.trim()) {
          executeCommand(terminalInput);
        } else {
          stepSection(1);
        }
        return;
      }

      if (key === "Escape") {
        if (terminalInput.length > 0) {
          setTerminalInput("");
          setTerminalStatus("cleared input");
        } else {
          setActiveSection("home");
          setTerminalStatus("reset → home");
        }
        return;
      }

      if (key === "Backspace") {
        setTerminalInput((prev) => prev.slice(0, -1));
        return;
      }

      if (key === "ArrowDown") {
        scrollScreenBy(110);
        setTerminalStatus("scrolled down");
        return;
      }

      if (key === "ArrowUp") {
        scrollScreenBy(-110);
        setTerminalStatus("scrolled up");
        return;
      }

      if (key === "ArrowRight") {
        stepSection(1);
        return;
      }

      if (key === "ArrowLeft") {
        stepSection(-1);
        return;
      }

      if (key.length === 1) {
        setTerminalInput((prev) => prev + key);
      }
    },
    [executeCommand, flashKey, powerState, scrollScreenBy, stepSection, terminalInput]
  );

  const handleTerminalKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLInputElement>) => {
      if (event.key === "Enter") {
        event.preventDefault();
        flashKey("Enter");
        executeCommand(terminalInput);
      } else if (event.key === "Escape") {
        if (terminalInput.length > 0) {
          event.preventDefault();
          event.stopPropagation();
          flashKey("Escape");
          setTerminalInput("");
          setTerminalStatus("cleared input");
        }
      } else if (event.key === "ArrowDown") {
        event.preventDefault();
        flashKey("ArrowDown");
        scrollScreenBy(110);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        flashKey("ArrowUp");
        scrollScreenBy(-110);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        flashKey("ArrowRight");
        stepSection(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        flashKey("ArrowLeft");
        stepSection(-1);
      } else if (event.key === "Backspace" || event.key.length === 1) {
        flashKey(event.key);
      }
    },
    [executeCommand, flashKey, scrollScreenBy, stepSection, terminalInput]
  );

  const handleModalKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLDivElement>) => {
      if (event.target === expandedInputRef.current) return;
      if (powerState !== "on") return;
      const tag = (event.target as HTMLElement).tagName;
      if (tag === "A" || tag === "BUTTON") {
        if (event.key === "Enter" || event.key === " ") {
          flashKey(event.key);
          return;
        }
      }
      if (
        event.key === "ArrowDown" ||
        event.key === "ArrowUp" ||
        event.key === "ArrowLeft" ||
        event.key === "ArrowRight"
      ) {
        event.preventDefault();
        handleKeyPress(event.key);
      } else if (event.key.length === 1 && !event.metaKey && !event.ctrlKey) {
        flashKey(event.key);
      }
    },
    [flashKey, handleKeyPress, powerState]
  );

  const handleCompactPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!canHover || shouldReduceMotion || isExpanded || !triggerRef.current)
      return;
    const rect = triggerRef.current.getBoundingClientRect();
    const normX = Math.max(
      -1,
      Math.min(1, (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2))
    );
    const normY = Math.max(
      -1,
      Math.min(1, (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2))
    );
    rawRotateY.set(normX * 7);
    rawRotateX.set(-normY * 4.5);
    rawShiftX.set(normX * 6);
    rawShiftY.set(normY * 4);
  };

  const isLit = powerState === "on" || powerState === "booting";

  return (
    <>
      {/* 1. COMPACT HERO 3D CENTERPIECE */}
      <div
        ref={triggerRef}
        role="button"
        tabIndex={0}
        aria-label="Open interactive HP Victus laptop view"
        aria-expanded={isExpanded}
        onClick={openExpanded}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openExpanded();
          }
        }}
        onPointerMove={handleCompactPointerMove}
        onPointerLeave={resetTilt}
        style={{ perspective: 1100 }}
        className="group relative mx-auto w-full max-w-[300px] cursor-pointer px-4 pb-8 pt-2 outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-4 focus-visible:ring-offset-[#0C0C0C] rounded-3xl sm:max-w-[400px] sm:pb-10 md:max-w-[440px] lg:max-w-[470px]"
      >
        {/* Subtle ambient cyan/violet glow under centerpiece */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -inset-x-4 bottom-2 top-2 rounded-full blur-3xl transition-opacity duration-700 ${
            isLit ? "opacity-100" : "opacity-15"
          }`}
          style={{
            background:
              "radial-gradient(ellipse at 50% 52%, rgba(56,189,248,0.18) 0%, rgba(168,85,247,0.15) 45%, rgba(12,12,12,0) 74%)",
          }}
        />

        {/* Quiet float wrapper */}
        <motion.div
          animate={
            shouldReduceMotion || powerState === "off" || isExpanded
              ? { y: 0 }
              : { y: [0, -5, 0] }
          }
          transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut" }}
        >
          {/* Subtle cursor-following 3D tilt wrapper */}
          <motion.div
            style={
              canHover && !shouldReduceMotion && !isExpanded
                ? {
                    rotateX,
                    rotateY,
                    x: shiftX,
                    y: shiftY,
                    transformStyle: "preserve-3d",
                  }
                : undefined
            }
            className="relative mx-auto w-full will-change-transform transition-transform duration-200 group-hover:scale-[1.02]"
          >
            {/* Sculpted Aluminum Lid Frame */}
            <div className="relative rounded-t-[11px] rounded-b-[4px] bg-gradient-to-b from-[#454B56] via-[#242830] to-[#14171D] p-[2px] shadow-[0_14px_32px_rgba(0,0,0,0.72)] sm:rounded-t-[14px]">
              <div className="rounded-t-[9px] rounded-b-[3px] bg-gradient-to-b from-[#1E2128] via-[#13151A] to-[#101216] px-1.5 pb-1.5 pt-2 sm:rounded-t-[12px] sm:px-2 sm:pb-2 sm:pt-2.5">
                {/* Webcam & Dual Mic Bar */}
                <div
                  aria-hidden="true"
                  className="mb-1 flex items-center justify-center gap-1.5"
                >
                  <span className="h-[3px] w-[3px] rounded-full bg-[#3E4450]" />
                  <span className="flex h-1.5 w-1.5 items-center justify-center rounded-full bg-[#090A0D] ring-1 ring-[#3E4450]">
                    <span
                      className={`h-[2px] w-[2px] rounded-full ${
                        isLit ? "bg-[#38BDF8]/80" : "bg-[#22262E]"
                      }`}
                    />
                  </span>
                  <span className="h-[3px] w-[3px] rounded-full bg-[#3E4450]" />
                </div>

                {/* Live Mini Portfolio Display */}
                <LaptopScreen
                  instanceId="compact"
                  mode="compact"
                  powerState={powerState}
                  activeSection={activeSection}
                  onSelectSection={setActiveSection}
                  onPowerOn={handlePowerOn}
                  scrollContainerRef={compactScrollRef}
                  terminalInputRef={compactInputRef}
                  terminalInput={terminalInput}
                  terminalStatus={terminalStatus}
                  onTerminalChange={setTerminalInput}
                  onTerminalSubmit={() => executeCommand(terminalInput)}
                  onTerminalKeyDown={handleTerminalKeyDown}
                />

                {/* Victus V Chin Emblem */}
                <div className="flex h-3.5 items-center justify-center sm:h-4">
                  <svg
                    viewBox="0 0 64 48"
                    className="h-2.5 w-3.5 text-[#B4BFC9]/85 sm:h-3 sm:w-4"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M8 8L32 42L56 8H45L32 27L19 8H8Z" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Cylindrical Dual-Knuckle Hinge */}
            <div
              aria-hidden="true"
              className="mx-auto flex h-1.5 w-[90%] items-center justify-between rounded-sm bg-gradient-to-b from-[#090A0D] via-[#343943] to-[#0B0D10] sm:h-2"
            >
              <span className="ml-5 h-full w-6 rounded-sm bg-[#1A1D24] sm:w-9" />
              <span className="mr-5 h-full w-6 rounded-sm bg-[#1A1D24] sm:w-9" />
            </div>

            {/* Sculpted 3D Angled Base Deck */}
            <LaptopKeyboard
              mode="compact"
              powerState={powerState}
              activeKey={activeKey}
              onKeyPress={handleKeyPress}
              onPowerToggle={handlePowerToggle}
              onTouchpadClick={openExpanded}
            />
          </motion.div>
        </motion.div>

        {/* Subtle discovery badge hovering cleanly under compact centerpiece */}
        <div className="mt-1 flex items-center justify-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D7E2EA]/16 bg-[#14171C]/85 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.18em] text-[#BBCCD7]/85 transition-colors group-hover:border-[#38BDF8]/50 group-hover:text-white">
            <Maximize2 className="h-3 w-3 text-[#38BDF8]" aria-hidden="true" />
            <span>Click to interact</span>
          </span>
        </div>
      </div>

      {/* 2. ENLARGED FOCUSED INTERACTIVE MODAL VIEW */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            key="laptop-modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label="Interactive HP Victus Laptop Portfolio"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0.01 : 0.22 }}
            onClick={closeExpanded}
            onKeyDown={handleModalKeyDown}
            className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#050608]/88 px-3 py-6 backdrop-blur-md sm:items-center sm:px-6 sm:py-8"
          >
            <motion.div
              key="laptop-modal-panel"
              initial={
                shouldReduceMotion
                  ? { opacity: 1 }
                  : { opacity: 0, scale: 0.72, y: 24 }
              }
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.85, y: 16 }
              }
              transition={{
                duration: shouldReduceMotion ? 0.01 : 0.42,
                ease: EASE_OUT_EXPO,
              }}
              onClick={(event) => event.stopPropagation()}
              className="relative my-auto w-full max-w-[920px]"
            >
              {/* Overlay Control Bar */}
              <div className="mb-3 flex items-center justify-between gap-3 px-1">
                <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#BBCCD7]/80 sm:text-xs">
                  Interactive Mode · Click nav, type commands, or press Esc
                </p>

                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={closeExpanded}
                  aria-label="Close interactive laptop view"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#D7E2EA]/30 bg-[#14171D] px-3.5 py-1.5 text-xs font-medium uppercase tracking-[0.16em] text-[#D7E2EA] transition-colors hover:border-[#38BDF8] hover:bg-[#1C222D] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Close</span>
                </button>
              </div>

              {/* Ambient glow behind enlarged laptop */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute -inset-x-6 bottom-6 top-10 rounded-full blur-3xl transition-opacity duration-700 ${
                  isLit ? "opacity-100" : "opacity-15"
                }`}
                style={{
                  background:
                    "radial-gradient(ellipse at 50% 45%, rgba(56,189,248,0.16) 0%, rgba(168,85,247,0.14) 44%, rgba(5,6,8,0) 74%)",
                }}
              />

              {/* Steady Enlarged HP Victus Chassis (tilt disabled for comfortable interaction) */}
              <div className="relative mx-auto w-full px-1 pb-4 sm:px-3">
                {/* Lid Frame */}
                <div className="relative rounded-t-[15px] rounded-b-[6px] bg-gradient-to-b from-[#454B56] via-[#242830] to-[#14171D] p-[2.5px] shadow-[0_24px_60px_rgba(0,0,0,0.82)] sm:rounded-t-[18px]">
                  <div className="rounded-t-[13px] rounded-b-[4px] bg-gradient-to-b from-[#1E2128] via-[#13151A] to-[#101216] px-2 pb-2 pt-2.5 sm:rounded-t-[16px] sm:px-3 sm:pb-2.5 sm:pt-3.5">
                    {/* Webcam & Dual Mic Bar */}
                    <div
                      aria-hidden="true"
                      className="mb-1.5 flex items-center justify-center gap-2 sm:mb-2"
                    >
                      <span className="h-1 w-1 rounded-full bg-[#3E4450]" />
                      <span className="flex h-2 w-2 items-center justify-center rounded-full bg-[#090A0D] ring-1 ring-[#3E4450]">
                        <span
                          className={`h-0.5 w-0.5 rounded-full transition-colors ${
                            isLit ? "bg-[#38BDF8]/80" : "bg-[#22262E]"
                          }`}
                        />
                      </span>
                      <span className="h-1 w-1 rounded-full bg-[#3E4450]" />
                    </div>

                    {/* Full Interactive Scrollable Screen */}
                    <LaptopScreen
                      instanceId="expanded"
                      mode="expanded"
                      powerState={powerState}
                      activeSection={activeSection}
                      onSelectSection={setActiveSection}
                      onPowerOn={handlePowerOn}
                      scrollContainerRef={expandedScrollRef}
                      terminalInputRef={expandedInputRef}
                      terminalInput={terminalInput}
                      terminalStatus={terminalStatus}
                      onTerminalChange={setTerminalInput}
                      onTerminalSubmit={() => executeCommand(terminalInput)}
                      onTerminalKeyDown={handleTerminalKeyDown}
                    />

                    {/* Victus V Chin Emblem */}
                    <div className="flex h-5 items-center justify-center sm:h-6">
                      <svg
                        viewBox="0 0 64 48"
                        className="h-3 w-4 text-[#B4BFC9]/85 sm:h-3.5 sm:w-4.5"
                        fill="currentColor"
                        aria-hidden="true"
                      >
                        <path d="M8 8L32 42L56 8H45L32 27L19 8H8Z" />
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Cylindrical Hinge */}
                <div
                  aria-hidden="true"
                  className="mx-auto flex h-2 w-[90%] items-center justify-between rounded-sm bg-gradient-to-b from-[#090A0D] via-[#343943] to-[#0B0D10] sm:h-2.5"
                >
                  <span className="ml-6 h-full w-8 rounded-sm bg-[#1A1D24] sm:w-12" />
                  <span className="mr-6 h-full w-8 rounded-sm bg-[#1A1D24] sm:w-12" />
                </div>

                {/* Usable Clickable Keyboard Base */}
                <LaptopKeyboard
                  mode="expanded"
                  powerState={powerState}
                  activeKey={activeKey}
                  onKeyPress={handleKeyPress}
                  onPowerToggle={handlePowerToggle}
                  onTouchpadClick={() => {
                    if (powerState === "on") {
                      expandedInputRef.current?.focus();
                      setTerminalStatus("terminal focused");
                    }
                  }}
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
