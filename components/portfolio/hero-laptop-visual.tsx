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
 * Exact screen interior rectangle inside cropped public/images/victus-realistic-shell.png
 * (1216×912, transparent alpha background with blank matte screen).
 */
const SHELL_SCREEN_BOUNDS = {
  left: "13.82%",
  top: "4.28%",
  width: "72.45%",
  height: "52.96%",
} as const;

interface VictusShellFrameProps {
  readonly instanceId: "compact" | "expanded";
  readonly mode: "compact" | "expanded";
  readonly powerState: PowerState;
  readonly activeSection: ScreenSectionId;
  readonly activeKey: string | null;
  readonly onSelectSection: (section: ScreenSectionId) => void;
  readonly onPowerOn: () => void;
  readonly onPowerToggle: () => void;
  readonly onKeyPress: (key: string) => void;
  readonly onTouchpadClick: () => void;
  readonly scrollContainerRef: React.RefObject<HTMLDivElement | null>;
  readonly terminalInputRef: React.RefObject<HTMLInputElement | null>;
  readonly terminalInput: string;
  readonly terminalStatus: string;
  readonly onTerminalChange: (value: string) => void;
  readonly onTerminalSubmit: () => void;
  readonly onTerminalKeyDown: (
    event: ReactKeyboardEvent<HTMLInputElement>
  ) => void;
}

function VictusShellFrame({
  instanceId,
  mode,
  powerState,
  activeSection,
  activeKey,
  onSelectSection,
  onPowerOn,
  onPowerToggle,
  onKeyPress,
  onTouchpadClick,
  scrollContainerRef,
  terminalInputRef,
  terminalInput,
  terminalStatus,
  onTerminalChange,
  onTerminalSubmit,
  onTerminalKeyDown,
}: VictusShellFrameProps): JSX.Element {
  return (
    <div className="relative aspect-[1216/912] w-full select-none">
      {/* Photorealistic HP Victus chassis shell image (physical body only) */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/victus-realistic-shell.png"
        alt="HP Victus gaming laptop displaying Shriyansh Soni's interactive portfolio"
        width={1216}
        height={912}
        loading="eager"
        decoding="sync"
        draggable={false}
        className="block h-full w-full object-contain drop-shadow-[0_24px_52px_rgba(0,0,0,0.78)]"
      />

      {/* Functional React Portfolio Screen layered inside blank screen area */}
      <div
        style={{
          left: SHELL_SCREEN_BOUNDS.left,
          top: SHELL_SCREEN_BOUNDS.top,
          width: SHELL_SCREEN_BOUNDS.width,
          height: SHELL_SCREEN_BOUNDS.height,
        }}
        className="absolute z-10 overflow-hidden"
      >
        <LaptopScreen
          instanceId={instanceId}
          mode={mode}
          powerState={powerState}
          activeSection={activeSection}
          onSelectSection={onSelectSection}
          onPowerOn={onPowerOn}
          scrollContainerRef={scrollContainerRef}
          terminalInputRef={terminalInputRef}
          terminalInput={terminalInput}
          terminalStatus={terminalStatus}
          onTerminalChange={onTerminalChange}
          onTerminalSubmit={onTerminalSubmit}
          onTerminalKeyDown={onTerminalKeyDown}
        />
      </div>

      {/* Transparent accessible controls aligned over physical keys, power & trackpad */}
      <LaptopKeyboard
        mode={mode}
        powerState={powerState}
        activeKey={activeKey}
        onKeyPress={onKeyPress}
        onPowerToggle={onPowerToggle}
        onTouchpadClick={onTouchpadClick}
      />
    </div>
  );
}

/**
 * Photorealistic HP Victus interactive hero centerpiece:
 * - Compact hero view: centered, recognizable, subtly floating & cursor-tilting.
 * - Click/tap expands smoothly into a steady focused interactive modal.
 * - Preserves Power toggle isolation, Escape close, focus restoration,
 *   keyboard hit areas, command terminal, and reduced-motion support.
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
  const [isExpanded, setIsExpanded] = useState(false);
  const [powerState, setPowerState] = useState<PowerState>("on");
  const [activeSection, setActiveSection] = useState<ScreenSectionId>("home");
  const [terminalInput, setTerminalInput] = useState("");
  const [terminalStatus, setTerminalStatus] = useState("ready · try 'help'");
  const [activeKey, setActiveKey] = useState<string | null>(null);

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rawShiftX = useMotionValue(0);
  const rawShiftY = useMotionValue(0);

  const rotateX = useSpring(rawRotateX, { stiffness: 120, damping: 20, mass: 0.7 });
  const rotateY = useSpring(rawRotateY, { stiffness: 120, damping: 20, mass: 0.7 });
  const shiftX = useSpring(rawShiftX, { stiffness: 120, damping: 20, mass: 0.7 });
  const shiftY = useSpring(rawShiftY, { stiffness: 120, damping: 20, mass: 0.7 });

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

  // Lock page scroll and handle Escape cleanly while enlarged modal is open
  useEffect(() => {
    if (!isExpanded) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.setTimeout(() => closeButtonRef.current?.focus(), 60);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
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
    keyFlashTimerRef.current = window.setTimeout(() => setActiveKey(null), 180);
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
        scrollScreenBy(120);
        setTerminalStatus("scrolled down");
        return;
      }

      if (key === "ArrowUp") {
        scrollScreenBy(-120);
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
        scrollScreenBy(120);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        flashKey("ArrowUp");
        scrollScreenBy(-120);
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
    if (
      (event.pointerType !== "mouse" && event.pointerType !== "pen") ||
      isExpanded ||
      !triggerRef.current
    )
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
    // Strong enough to read as real depth while staying comfortable. Reduced
    // motion keeps a smaller cursor response and disables the idle float below.
    const tilt = shouldReduceMotion ? 4 : 11;
    const drift = shouldReduceMotion ? 0 : 10;
    rawRotateY.set(normX * tilt);
    rawRotateX.set(-normY * (shouldReduceMotion ? 3 : 8));
    rawShiftX.set(normX * drift);
    rawShiftY.set(normY * (shouldReduceMotion ? 0 : 6));
  };

  const isLit = powerState === "on" || powerState === "booting";

  return (
    <>
      {/* 1. COMPACT RECOGNIZABLE HERO CENTERPIECE */}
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
        style={{ perspective: 1000, perspectiveOrigin: "50% 55%" }}
        className="group relative mx-auto w-full max-w-[340px] cursor-pointer rounded-3xl px-2 pb-2 pt-1 outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-4 focus-visible:ring-offset-[#0C0C0C] sm:max-w-[500px] md:max-w-[550px] lg:max-w-[600px]"
      >
        {/* Subtle ambient cyan/violet glow under chassis */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -inset-x-6 bottom-6 top-2 rounded-full blur-3xl transition-opacity duration-700 ${
            isLit ? "opacity-100" : "opacity-15"
          }`}
          style={{
            background:
              "radial-gradient(ellipse at 50% 52%, rgba(56,189,248,0.16) 0%, rgba(168,85,247,0.14) 44%, rgba(12,12,12,0) 74%)",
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
              !isExpanded
                ? {
                    rotateX,
                    rotateY,
                    x: shiftX,
                    y: shiftY,
                    transformStyle: "preserve-3d",
                  }
                : undefined
            }
            className="relative mx-auto w-full transition-transform duration-200 will-change-transform group-hover:scale-[1.015]"
          >
            <VictusShellFrame
              instanceId="compact"
              mode="compact"
              powerState={powerState}
              activeSection={activeSection}
              activeKey={activeKey}
              onSelectSection={setActiveSection}
              onPowerOn={handlePowerOn}
              onPowerToggle={handlePowerToggle}
              onKeyPress={handleKeyPress}
              onTouchpadClick={openExpanded}
              scrollContainerRef={compactScrollRef}
              terminalInputRef={compactInputRef}
              terminalInput={terminalInput}
              terminalStatus={terminalStatus}
              onTerminalChange={setTerminalInput}
              onTerminalSubmit={() => executeCommand(terminalInput)}
              onTerminalKeyDown={handleTerminalKeyDown}
            />
          </motion.div>
        </motion.div>

        {/* Clean discovery pill below compact laptop */}
        <div className="mt-2 flex items-center justify-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D7E2EA]/16 bg-[#14171C]/85 px-3.5 py-1 text-[10px] font-medium uppercase tracking-[0.18em] text-[#BBCCD7]/85 transition-colors group-hover:border-[#38BDF8]/50 group-hover:text-white">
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
            className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#050608]/90 px-2 py-5 backdrop-blur-md sm:items-center sm:px-6 sm:py-8"
          >
            <motion.div
              key="laptop-modal-panel"
              initial={
                shouldReduceMotion
                  ? { opacity: 1 }
                  : { opacity: 0, scale: 0.78, y: 20 }
              }
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.88, y: 12 }
              }
              transition={{
                duration: shouldReduceMotion ? 0.01 : 0.38,
                ease: EASE_OUT_EXPO,
              }}
              onClick={(event) => event.stopPropagation()}
              className="relative my-auto w-full max-w-[960px]"
            >
              {/* Top Modal Control Bar */}
              <div className="mb-2 flex items-center justify-between gap-3 px-2 sm:mb-3">
                <p className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-[#BBCCD7]/80 sm:text-xs">
                  Interactive Mode · Click nav, keys, trackpad, or press Esc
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

              {/* Steady Enlarged Photorealistic Victus Laptop */}
              <div className="relative mx-auto w-full">
                <VictusShellFrame
                  instanceId="expanded"
                  mode="expanded"
                  powerState={powerState}
                  activeSection={activeSection}
                  activeKey={activeKey}
                  onSelectSection={setActiveSection}
                  onPowerOn={handlePowerOn}
                  onPowerToggle={handlePowerToggle}
                  onKeyPress={handleKeyPress}
                  onTouchpadClick={() => {
                    if (powerState === "on") {
                      expandedInputRef.current?.focus();
                      setTerminalStatus("terminal focused");
                    }
                  }}
                  scrollContainerRef={expandedScrollRef}
                  terminalInputRef={expandedInputRef}
                  terminalInput={terminalInput}
                  terminalStatus={terminalStatus}
                  onTerminalChange={setTerminalInput}
                  onTerminalSubmit={() => executeCommand(terminalInput)}
                  onTerminalKeyDown={handleTerminalKeyDown}
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
