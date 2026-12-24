"use client";

import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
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

/**
 * Interactive HP Victus laptop centerpiece built entirely from real,
 * accessible React UI — featuring cursor-tracking 3D spring tilt, gentle float,
 * working Power toggle with boot sequence, scrollable portfolio screen,
 * and clickable + physical keyboard support.
 */
export function HeroLaptopVisual(): JSX.Element {
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const terminalInputRef = useRef<HTMLInputElement>(null);
  const bootTimerRef = useRef<number | null>(null);
  const keyFlashTimerRef = useRef<number | null>(null);

  const shouldReduceMotion = useReducedMotion();
  const [canHover, setCanHover] = useState(false);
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
      const next = SECTION_IDS[(idx + delta + SECTION_IDS.length) % SECTION_IDS.length];
      setActiveSection(next);
      setTerminalStatus(`opened: ${next}`);
    },
    [activeSection]
  );

  const scrollScreenBy = useCallback(
    (amount: number) => {
      scrollContainerRef.current?.scrollBy({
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
        setTerminalInput("");
        setActiveSection("home");
        setTerminalStatus("reset → home");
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
        event.preventDefault();
        flashKey("Escape");
        setTerminalInput("");
        setActiveSection("home");
        setTerminalStatus("reset → home");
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

  // Scoped physical keyboard listener when focus is inside the laptop container
  const handleContainerKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLDivElement>) => {
      if (event.target === terminalInputRef.current) return;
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
        event.key === "ArrowRight" ||
        event.key === "Escape"
      ) {
        event.preventDefault();
        handleKeyPress(event.key);
      } else if (event.key.length === 1 && !event.metaKey && !event.ctrlKey) {
        flashKey(event.key);
      }
    },
    [flashKey, handleKeyPress, powerState]
  );

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!canHover || shouldReduceMotion || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const normX = Math.max(
      -1,
      Math.min(1, (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2))
    );
    const normY = Math.max(
      -1,
      Math.min(1, (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2))
    );
    rawRotateY.set(normX * 4.5);
    rawRotateX.set(-normY * 3);
    rawShiftX.set(normX * 7);
    rawShiftY.set(normY * 4);
  };

  const handlePointerLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
    rawShiftX.set(0);
    rawShiftY.set(0);
  };

  const isLit = powerState === "on" || powerState === "booting";

  return (
    <motion.div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onKeyDown={handleContainerKeyDown}
      initial={
        shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 24, scale: 0.97 }
      }
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.85, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
      style={{ perspective: 1300 }}
      className="relative mx-auto w-full max-w-[360px] px-2 pb-5 sm:max-w-[560px] sm:pb-7 md:max-w-[680px] lg:max-w-[780px] lg:pb-8 xl:max-w-[820px]"
    >
      {/* Ambient cyan-purple screen glow behind chassis (dims cleanly when off) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-x-6 -top-4 bottom-8 rounded-full blur-3xl transition-opacity duration-700 ${
          isLit ? "opacity-100" : "opacity-15"
        }`}
        style={{
          background:
            "radial-gradient(ellipse at 50% 45%, rgba(56,189,248,0.16) 0%, rgba(168,85,247,0.14) 42%, rgba(12,12,12,0) 72%)",
        }}
      />

      {/* Quiet idle float wrapper */}
      <motion.div
        animate={
          shouldReduceMotion || powerState === "off"
            ? { y: 0 }
            : { y: [0, -5, 0] }
        }
        transition={{
          duration: 6,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      >
        {/* Cursor-tracking 3D tilt wrapper */}
        <motion.div
          style={
            canHover && !shouldReduceMotion
              ? {
                  rotateX,
                  rotateY,
                  x: shiftX,
                  y: shiftY,
                  transformStyle: "preserve-3d",
                }
              : undefined
          }
          className="relative mx-auto w-full will-change-transform"
        >
          {/* Laptop Lid / Display Frame */}
          <div className="relative rounded-t-[14px] rounded-b-[6px] border border-[#323740] bg-gradient-to-b from-[#23262C] via-[#17191E] to-[#13151A] px-2 pb-2 pt-3 shadow-[0_18px_40px_rgba(0,0,0,0.65)] sm:rounded-t-[18px] sm:px-3 sm:pb-3 sm:pt-4">
            {/* Top Bezel Webcam & Dual Mic Pinholes */}
            <div
              aria-hidden="true"
              className="mb-1.5 flex items-center justify-center gap-2 sm:mb-2"
            >
              <span className="h-1 w-1 rounded-full bg-[#3A3F48]" />
              <span className="flex h-2 w-2 items-center justify-center rounded-full bg-[#0B0C0F] ring-1 ring-[#3A3F48]">
                <span
                  className={`h-0.5 w-0.5 rounded-full transition-colors ${
                    isLit ? "bg-[#38BDF8]/70" : "bg-[#242830]"
                  }`}
                />
              </span>
              <span className="h-1 w-1 rounded-full bg-[#3A3F48]" />
            </div>

            {/* Real Interactive React Portfolio Screen */}
            <LaptopScreen
              powerState={powerState}
              activeSection={activeSection}
              onSelectSection={setActiveSection}
              onPowerOn={handlePowerOn}
              scrollContainerRef={scrollContainerRef}
              terminalInputRef={terminalInputRef}
              terminalInput={terminalInput}
              terminalStatus={terminalStatus}
              onTerminalChange={setTerminalInput}
              onTerminalSubmit={() => executeCommand(terminalInput)}
              onTerminalKeyDown={handleTerminalKeyDown}
            />

            {/* Victus Chin Emblem */}
            <div className="flex h-5 items-center justify-center sm:h-7">
              <svg
                viewBox="0 0 64 48"
                className="h-3 w-4 text-[#A9B4BF]/85 sm:h-4 sm:w-5"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M8 8L32 42L56 8H45L32 27L19 8H8Z" />
              </svg>
            </div>
          </div>

          {/* Center Hinge Bridge */}
          <div
            aria-hidden="true"
            className="mx-auto flex h-2 w-[88%] items-center justify-between rounded-sm bg-gradient-to-b from-[#0E1014] via-[#282C33] to-[#0E1014] sm:h-2.5"
          >
            <span className="ml-6 h-full w-8 rounded-sm bg-[#1A1D23] sm:w-12" />
            <span className="mr-6 h-full w-8 rounded-sm bg-[#1A1D23] sm:w-12" />
          </div>

          {/* Interactive Backlit Keyboard Base Deck */}
          <LaptopKeyboard
            powerState={powerState}
            activeKey={activeKey}
            onKeyPress={handleKeyPress}
            onPowerToggle={handlePowerToggle}
            onTouchpadClick={() => {
              if (powerState === "on") {
                terminalInputRef.current?.focus();
                setTerminalStatus("terminal focused");
              }
            }}
          />
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
