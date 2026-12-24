"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type JSX,
} from "react";
import {
  SCREEN_SECTIONS,
  type PowerState,
  type ScreenSectionId,
} from "@/components/portfolio/laptop-screen";
import { Victus3DViewer } from "@/components/portfolio/victus-3d-viewer";

const SECTION_IDS: readonly ScreenSectionId[] = SCREEN_SECTIONS.map((s) => s.id);
const FLIP_EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const FLIP_OPEN_MS = 560;
const FLIP_CLOSE_MS = 500;

function computeExpandedRect(): {
  top: number;
  left: number;
  width: number;
  height: number;
} {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const width = Math.min(vw * 0.94, 1440);
  const height = Math.min(vh * 0.9, 920);
  return {
    top: (vh - height) / 2,
    left: (vw - width) / 2,
    width,
    height,
  };
}

function computeFlipTransform(
  slotRect: DOMRect,
  expRect: { top: number; left: number; width: number; height: number }
): string {
  const scale = Math.min(
    slotRect.width / Math.max(1, expRect.width),
    slotRect.height / Math.max(1, expRect.height)
  );
  const slotCx = slotRect.left + slotRect.width / 2;
  const slotCy = slotRect.top + slotRect.height / 2;
  const expCx = expRect.left + expRect.width / 2;
  const expCy = expRect.top + expRect.height / 2;
  const dx = slotCx - expCx;
  const dy = slotCy - expCy;
  return `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
}

/**
 * Toolbar-free, single-instance 3D HP Victus centerpiece:
 * - Compact mode: lives directly in normal document flow inside the Hero section
 *   below "SHRIYANSH SONI" (never fixed or sticky — scrolls naturally with Hero).
 * - Automatically hides & pauses WebGL rendering via IntersectionObserver once
 *   the Hero section leaves the viewport so it can never overlap lower sections.
 * - Expanded mode: temporarily elevates the EXACT SAME canvas to a fixed FLIP
 *   overlay while open, then smoothly returns it into normal Hero flow on close.
 */
export function HeroLaptopVisual(): JSX.Element {
  const slotRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const hiddenInputRef = useRef<HTMLInputElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const bootTimerRef = useRef<number | null>(null);
  const keyFlashTimerRef = useRef<number | null>(null);
  const transitionTimerRef = useRef<number | null>(null);

  const shouldReduceMotion = useReducedMotion();
  const [webglOk, setWebglOk] = useState(true);
  const [isExpanded, setIsExpanded] = useState(false);

  // Detect unsupported WebGL or low-power narrow mobile devices early
  useEffect(() => {
    const isNarrow = window.innerWidth < 768;
    const nav = navigator as Navigator & { deviceMemory?: number };
    const lowCores =
      typeof nav.hardwareConcurrency === "number" && nav.hardwareConcurrency <= 2;
    const lowMemory =
      typeof nav.deviceMemory === "number" && nav.deviceMemory <= 2;
    const hasWebGL = (() => {
      try {
        const c = document.createElement("canvas");
        return !!(c.getContext("webgl2") || c.getContext("webgl"));
      } catch {
        return false;
      }
    })();

    if (!hasWebGL || (isNarrow && (lowCores || lowMemory))) {
      const id = window.setTimeout(() => setWebglOk(false), 0);
      return () => window.clearTimeout(id);
    }
  }, []);
  const [isInOverlay, setIsInOverlay] = useState(false);
  const [isHeroVisible, setIsHeroVisible] = useState(true);

  const [powerState, setPowerState] = useState<PowerState>("on");
  const [activeSection, setActiveSection] = useState<ScreenSectionId>("home");
  const [terminalInput, setTerminalInput] = useState("");
  const [terminalStatus, setTerminalStatus] = useState("ready · try 'help'");
  const [pressedKeyCode, setPressedKeyCode] = useState<string | null>(null);

  const isExpandedRef = useRef(false);
  const isTransitioningRef = useRef(false);

  // Observe Hero slot visibility so compact canvas hides & pauses outside Hero
  useEffect(() => {
    const slot = slotRef.current;
    if (!slot) return;
    if (typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsHeroVisible(entry.isIntersecting);
      },
      { threshold: 0 }
    );
    observer.observe(slot);
    return () => observer.disconnect();
  }, []);

  // Keep enlarged rect centered if browser resizes while open
  useEffect(() => {
    if (!isExpanded) return;
    const onResize = () => {
      if (isTransitioningRef.current) return;
      const stage = stageRef.current;
      if (!stage) return;
      const exp = computeExpandedRect();
      stage.style.transition = "none";
      stage.style.top = `${exp.top}px`;
      stage.style.left = `${exp.left}px`;
      stage.style.width = `${exp.width}px`;
      stage.style.height = `${exp.height}px`;
      stage.style.transform = "translate3d(0, 0, 0) scale(1)";
    };
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, [isExpanded]);

  useEffect(() => {
    return () => {
      if (bootTimerRef.current !== null) window.clearTimeout(bootTimerRef.current);
      if (keyFlashTimerRef.current !== null)
        window.clearTimeout(keyFlashTimerRef.current);
      if (transitionTimerRef.current !== null)
        window.clearTimeout(transitionTimerRef.current);
    };
  }, []);

  const flashKey = useCallback((code: string) => {
    setPressedKeyCode(code);
    if (keyFlashTimerRef.current !== null)
      window.clearTimeout(keyFlashTimerRef.current);
    keyFlashTimerRef.current = window.setTimeout(() => setPressedKeyCode(null), 150);
  }, []);

  const clearOverlayInlineStyles = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;
    stage.style.position = "";
    stage.style.top = "";
    stage.style.left = "";
    stage.style.width = "";
    stage.style.height = "";
    stage.style.transform = "";
    stage.style.transformOrigin = "";
    stage.style.transition = "";
    stage.style.zIndex = "";
  }, []);

  const openExpanded = useCallback(() => {
    if (isTransitioningRef.current || isExpandedRef.current) return;
    const slot = slotRef.current;
    const stage = stageRef.current;
    if (!slot || !stage) return;

    const fromRect = slot.getBoundingClientRect();
    const expRect = computeExpandedRect();
    const flipFrom = computeFlipTransform(fromRect, expRect);

    isTransitioningRef.current = true;
    isExpandedRef.current = true;
    setIsInOverlay(true);
    setIsExpanded(true);

    // Temporarily promote SAME canvas node to fixed overlay at expanded box
    stage.style.position = "fixed";
    stage.style.zIndex = "50";
    stage.style.top = `${expRect.top}px`;
    stage.style.left = `${expRect.left}px`;
    stage.style.width = `${expRect.width}px`;
    stage.style.height = `${expRect.height}px`;
    stage.style.transformOrigin = "center center";

    if (shouldReduceMotion) {
      stage.style.transition = "none";
      stage.style.transform = "translate3d(0, 0, 0) scale(1)";
      isTransitioningRef.current = false;
      closeButtonRef.current?.focus();
      return;
    }

    stage.style.transition = "none";
    stage.style.transform = flipFrom;
    void stage.getBoundingClientRect();

    requestAnimationFrame(() => {
      stage.style.transition = `transform ${FLIP_OPEN_MS}ms ${FLIP_EASE}`;
      stage.style.transform = "translate3d(0, 0, 0) scale(1)";
    });

    if (transitionTimerRef.current !== null)
      window.clearTimeout(transitionTimerRef.current);
    transitionTimerRef.current = window.setTimeout(() => {
      isTransitioningRef.current = false;
      closeButtonRef.current?.focus();
    }, FLIP_OPEN_MS + 20);
  }, [shouldReduceMotion]);

  const closeExpanded = useCallback(() => {
    if (isTransitioningRef.current || !isExpandedRef.current) return;
    const slot = slotRef.current;
    const stage = stageRef.current;
    if (!slot || !stage) return;

    isTransitioningRef.current = true;
    isExpandedRef.current = false;
    setIsExpanded(false);

    if (shouldReduceMotion) {
      clearOverlayInlineStyles();
      setIsInOverlay(false);
      isTransitioningRef.current = false;
      return;
    }

    const slotRect = slot.getBoundingClientRect();
    const expRect = stage.getBoundingClientRect();
    const flipTo = computeFlipTransform(slotRect, {
      top: expRect.top,
      left: expRect.left,
      width: expRect.width,
      height: expRect.height,
    });

    stage.style.transition = `transform ${FLIP_CLOSE_MS}ms ${FLIP_EASE}`;
    stage.style.transformOrigin = "center center";
    stage.style.transform = flipTo;

    if (transitionTimerRef.current !== null)
      window.clearTimeout(transitionTimerRef.current);
    transitionTimerRef.current = window.setTimeout(() => {
      clearOverlayInlineStyles();
      setIsInOverlay(false);
      isTransitioningRef.current = false;
    }, FLIP_CLOSE_MS + 20);
  }, [clearOverlayInlineStyles, shouldReduceMotion]);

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
      setPressedKeyCode(null);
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
          setTerminalStatus("home about build work journey contact");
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
          setTerminalStatus("shriyansh soni");
          break;
        case "clear":
          setTerminalStatus("cleared");
          break;
        case "power":
        case "sleep":
          handlePowerToggle();
          break;
        default:
          setTerminalStatus(`unknown: '${cmd}'`);
      }
    },
    [handlePowerToggle]
  );

  const handleKeyPress = useCallback(
    (code: string) => {
      flashKey(code);
      if (powerState !== "on") return;

      if (code === "Enter") {
        if (terminalInput.trim()) executeCommand(terminalInput);
        else stepSection(1);
        return;
      }
      if (code === "Escape") {
        if (terminalInput.length > 0) {
          setTerminalInput("");
          setTerminalStatus("cleared input");
        } else {
          closeExpanded();
        }
        return;
      }
      if (code === "Backspace") {
        setTerminalInput((prev) => prev.slice(0, -1));
        return;
      }
      if (code === "ArrowRight" || code === "ArrowDown") {
        stepSection(1);
        return;
      }
      if (code === "ArrowLeft" || code === "ArrowUp") {
        stepSection(-1);
        return;
      }
      if (code.length === 1) {
        setTerminalInput((prev) => prev + code);
      }
    },
    [closeExpanded, executeCommand, flashKey, powerState, stepSection, terminalInput]
  );

  useEffect(() => {
    if (!isExpanded) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        if (terminalInput.length > 0) {
          setTerminalInput("");
          setTerminalStatus("cleared input");
          flashKey("Escape");
        } else {
          closeExpanded();
        }
        return;
      }
      if (event.target === hiddenInputRef.current) return;
      if (powerState !== "on") return;

      if (
        event.key === "ArrowRight" ||
        event.key === "ArrowDown" ||
        event.key === "ArrowLeft" ||
        event.key === "ArrowUp"
      ) {
        event.preventDefault();
        handleKeyPress(event.key);
      } else if (event.key === "Enter") {
        event.preventDefault();
        handleKeyPress("Enter");
      } else if (event.key === "Backspace") {
        handleKeyPress("Backspace");
      } else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey) {
        handleKeyPress(event.key);
      }
    };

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
      rawRotateY.set(normX * (shouldReduceMotion ? 3 : 8));
      rawRotateX.set(normY * drift);
      rawShiftX.set(normX * (shouldReduceMotion ? 0 : 6));
      rawShiftY.set(normY * (shouldReduceMotion ? 0 : 6));
  };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [closeExpanded, flashKey, handleKeyPress, isExpanded, powerState, terminalInput.length]);

  const showCompactCanvas = isHeroVisible || isInOverlay;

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
      {/* Dark backdrop visible only while enlarged interactive overlay is open */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            key="victus-backdrop"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: shouldReduceMotion ? 0.01 : 0.42,
              ease: [0.22, 1, 0.36, 1],
            }}
            onClick={closeExpanded}
            className="fixed inset-0 z-40 bg-[#050608]/90 backdrop-blur-md"
          />
        )}
      </AnimatePresence>

      {/* Normal-flow Hero slot directly below "SHRIYANSH SONI" (never fixed/sticky in compact mode!) */}
      <div
        ref={slotRef}
        className="relative mx-auto h-[250px] w-full max-w-[820px] overflow-x-clip sm:h-[380px] md:h-[420px] lg:h-[450px]"
      >
        {webglOk ? (
          <div
            ref={stageRef}
            role={isExpanded ? "dialog" : undefined}
            aria-modal={isExpanded ? "true" : undefined}
            aria-label={
              isExpanded ? "Interactive HP Victus Laptop Portfolio" : undefined
            }
            className={`relative h-full w-full will-change-transform ${
              showCompactCanvas ? "visible pointer-events-auto" : "invisible pointer-events-none"
            }`}
          >
            <Victus3DViewer
              isExpanded={isExpanded}
              isVisible={isHeroVisible}
              powerState={powerState}
              activeSection={activeSection}
              terminalInput={terminalInput}
              terminalStatus={terminalStatus}
              pressedKeyCode={pressedKeyCode}
              onActivate={openExpanded}
              onBackdropClick={closeExpanded}
              onSelectSection={setActiveSection}
              onPowerToggle={handlePowerToggle}
              onKeyPress={handleKeyPress}
              onTrackpadClick={() => {
                if (powerState === "on") {
                  hiddenInputRef.current?.focus();
                  setTerminalStatus("typing ready");
                }
              }}
              onWebGLUnavailable={() => setWebglOk(false)}
            />

            <AnimatePresence>
              {isExpanded && (
                <motion.button
                  key="victus-close-btn"
                  ref={closeButtonRef}
                  type="button"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{
                    duration: shouldReduceMotion ? 0.01 : 0.24,
                    delay: shouldReduceMotion ? 0 : 0.14,
                  }}
                  onClick={closeExpanded}
                  aria-label="Close interactive laptop view"
                  className="absolute right-2 top-2 z-50 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#D7E2EA]/25 bg-[#12151B]/90 text-[#D7E2EA] backdrop-blur-md transition-colors hover:border-[#38BDF8] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </motion.button>
              )}
            </AnimatePresence>

            <input
              ref={hiddenInputRef}
              type="text"
              aria-label="Laptop terminal keyboard input"
              value={terminalInput}
              onChange={(event) => {
                const nextVal = event.target.value;
                const addedChar = nextVal.slice(-1);
                setTerminalInput(nextVal);
                if (addedChar) flashKey(addedChar);
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  flashKey("Enter");
                  executeCommand(terminalInput);
                } else if (event.key === "Escape") {
                  event.preventDefault();
                  if (terminalInput.length > 0) {
                    setTerminalInput("");
                    setTerminalStatus("cleared input");
                    flashKey("Escape");
                  } else {
                    closeExpanded();
                  }
                } else if (event.key === "Backspace") {
                  flashKey("Backspace");
                } else if (
                  event.key === "ArrowRight" ||
                  event.key === "ArrowDown"
                ) {
                  event.preventDefault();
                  flashKey(event.key);
                  stepSection(1);
                } else if (
                  event.key === "ArrowLeft" ||
                  event.key === "ArrowUp"
                ) {
                  event.preventDefault();
                  flashKey(event.key);
                  stepSection(-1);
                }
              }}
              className="sr-only"
            />
          </div>
        ) : (
          <div className="flex h-full w-full items-center justify-center px-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/victus-realistic-shell.png"
              alt="HP Victus gaming laptop displaying Shriyansh Soni's portfolio"
              width={1216}
              height={912}
              className="h-auto max-h-full w-full max-w-full object-contain"
            />
          </div>
        )}
      </div>
    </>
  );
}
