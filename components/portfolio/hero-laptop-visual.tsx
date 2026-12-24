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
import {
  Victus3DViewer,
  type InteractionPhase,
} from "@/components/portfolio/victus-3d-viewer";

const SECTION_IDS: readonly ScreenSectionId[] = SCREEN_SECTIONS.map((s) => s.id);
const FLIP_EASE = "cubic-bezier(0.37, 0, 0.16, 1)";
const FLIP_OPEN_MS = 520;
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
 * 1. Compact Hero view lives naturally in normal document flow below "SHRIYANSH SONI".
 * 2. Tapping from any 360° orbit angle smoothly sweeps the camera around to the
 *    straight-on front view first (`aligning`).
 * 3. Once aligned, smoothly FLIP-enlarges the SAME canvas into interactive mode
 *    while fading in the backdrop (`expanding` -> `interactive`), enabling screen,
 *    keyboard, and physical power controls.
 * 4. Closing smoothly returns it to its original Hero position and orbit angle.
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
  const [isDesktopInteractive, setIsDesktopInteractive] = useState(false);
  const [phase, setPhase] = useState<InteractionPhase>("idle");
  const [isHeroVisible, setIsHeroVisible] = useState(true);

  const [powerState, setPowerState] = useState<PowerState>("on");
  const [activeSection, setActiveSection] = useState<ScreenSectionId>("home");
  const [terminalInput, setTerminalInput] = useState("");
  const [terminalStatus, setTerminalStatus] = useState("ready · try 'help'");
  const [pressedKeyCode, setPressedKeyCode] = useState<string | null>(null);

  const phaseRef = useRef<InteractionPhase>("idle");
  const isOverlayActive = phase !== "idle";
  const isBackdropVisible = phase === "expanding" || phase === "interactive";
  const isInteractive = phase === "interactive";

  const setPhaseSync = useCallback((next: InteractionPhase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  // Enable tap-to-interact ONLY on desktop fine-pointer devices; mobile/touch stays 360° orbit-only
  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => {
      const enabled = mq.matches && window.innerWidth >= 768;
      setIsDesktopInteractive(enabled);
      if (!enabled && phaseRef.current !== "idle") {
        if (transitionTimerRef.current !== null) {
          window.clearTimeout(transitionTimerRef.current);
          transitionTimerRef.current = null;
        }
        const stage = stageRef.current;
        if (stage) {
          stage.style.position = "";
          stage.style.top = "";
          stage.style.left = "";
          stage.style.width = "";
          stage.style.height = "";
          stage.style.transform = "";
          stage.style.transformOrigin = "";
          stage.style.transition = "";
          stage.style.zIndex = "";
        }
        phaseRef.current = "idle";
        setPhase("idle");
      }
    };
    update();
    mq.addEventListener("change", update);
    window.addEventListener("resize", update, { passive: true });
    return () => {
      mq.removeEventListener("change", update);
      window.removeEventListener("resize", update);
    };
  }, []);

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

  // Hide compact canvas & pause GPU work once Hero scrolls offscreen
  useEffect(() => {
    const slot = slotRef.current;
    if (!slot || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsHeroVisible(entry.isIntersecting),
      { threshold: 0 }
    );
    observer.observe(slot);
    return () => observer.disconnect();
  }, []);

  // Keep enlarged rect centered on window resize while interactive
  useEffect(() => {
    if (phase !== "interactive") return;
    const onResize = () => {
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
  }, [phase]);

  useEffect(() => {
    return () => {
      if (bootTimerRef.current !== null) window.clearTimeout(bootTimerRef.current);
      if (keyFlashTimerRef.current !== null)
        window.clearTimeout(keyFlashTimerRef.current);
      if (transitionTimerRef.current !== null)
        window.clearTimeout(transitionTimerRef.current);
    };
  }, []);

  const handleWebGLUnavailable = useCallback(() => {
    setWebglOk(false);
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

  // Phase 2: Once camera has rotated straight-on to the front view, smoothly FLIP-expand!
  const beginExpandFlip = useCallback(() => {
    if (phaseRef.current !== "aligning") return;
    const slot = slotRef.current;
    const stage = stageRef.current;
    if (!slot || !stage) return;

    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }

    const fromRect = slot.getBoundingClientRect();
    const expRect = computeExpandedRect();
    const flipFrom = computeFlipTransform(fromRect, expRect);

    setPhaseSync("expanding");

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
      setPhaseSync("interactive");
      closeButtonRef.current?.focus();
      return;
    }

    stage.style.transition = "none";
    stage.style.transform = flipFrom;
    void stage.getBoundingClientRect();

    requestAnimationFrame(() => {
      if (phaseRef.current !== "expanding") return;
      stage.style.transition = `transform ${FLIP_OPEN_MS}ms ${FLIP_EASE}`;
      stage.style.transform = "translate3d(0, 0, 0) scale(1)";
    });

    transitionTimerRef.current = window.setTimeout(() => {
      transitionTimerRef.current = null;
      if (phaseRef.current !== "expanding") return;
      setPhaseSync("interactive");
      closeButtonRef.current?.focus();
    }, FLIP_OPEN_MS + 24);
  }, [setPhaseSync, shouldReduceMotion]);

  // Phase 1: Tapping laptop starts rotating camera smoothly to straight-on front view (desktop only)
  const openExpanded = useCallback(() => {
    if (!isDesktopInteractive) return;
    if (phaseRef.current !== "idle") return;
    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }
    setPhaseSync("aligning");
    // Reduced-motion jumps immediately via callback without waiting
    if (shouldReduceMotion) {
      requestAnimationFrame(() => beginExpandFlip());
    }
  }, [beginExpandFlip, isDesktopInteractive, setPhaseSync, shouldReduceMotion]);

  // Reverse cleanly from any phase ("aligning", "expanding", or "interactive")
  const closeExpanded = useCallback(() => {
    const currentPhase = phaseRef.current;
    if (currentPhase === "idle" || currentPhase === "closing") return;

    const slot = slotRef.current;
    const stage = stageRef.current;
    if (!slot || !stage) return;

    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }

    setPhaseSync("closing");

    if (shouldReduceMotion || currentPhase === "aligning") {
      // Laptop hasn't left Hero slot yet — just let camera smoothly orbit back!
      clearOverlayInlineStyles();
      transitionTimerRef.current = window.setTimeout(
        () => {
          transitionTimerRef.current = null;
          setPhaseSync("idle");
        },
        shouldReduceMotion ? 20 : 480
      );
      return;
    }

    const currentRect = stage.getBoundingClientRect();
    const slotRect = slot.getBoundingClientRect();
    const layoutTop = parseFloat(stage.style.top) || currentRect.top;
    const layoutLeft = parseFloat(stage.style.left) || currentRect.left;
    const layoutWidth = parseFloat(stage.style.width) || currentRect.width;
    const layoutHeight = parseFloat(stage.style.height) || currentRect.height;

    const startFlip = computeFlipTransform(currentRect, {
      top: layoutTop,
      left: layoutLeft,
      width: layoutWidth,
      height: layoutHeight,
    });
    const endFlip = computeFlipTransform(slotRect, {
      top: layoutTop,
      left: layoutLeft,
      width: layoutWidth,
      height: layoutHeight,
    });

    stage.style.transition = "none";
    stage.style.transformOrigin = "center center";
    stage.style.transform = startFlip;
    void stage.getBoundingClientRect();

    requestAnimationFrame(() => {
      if (phaseRef.current !== "closing") return;
      stage.style.transition = `transform ${FLIP_CLOSE_MS}ms ${FLIP_EASE}`;
      stage.style.transform = endFlip;
    });

    transitionTimerRef.current = window.setTimeout(() => {
      transitionTimerRef.current = null;
      if (phaseRef.current !== "closing") return;
      clearOverlayInlineStyles();
      setPhaseSync("idle");
    }, FLIP_CLOSE_MS + 24);
  }, [clearOverlayInlineStyles, setPhaseSync, shouldReduceMotion]);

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
      if (powerState !== "on" || !isInteractive) return;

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
    [closeExpanded, executeCommand, flashKey, isInteractive, powerState, stepSection, terminalInput]
  );

  useEffect(() => {
    if (!isOverlayActive) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        if (isInteractive && terminalInput.length > 0) {
          setTerminalInput("");
          setTerminalStatus("cleared input");
          flashKey("Escape");
        } else {
          closeExpanded();
        }
        return;
      }
      if (!isInteractive) return;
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

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [
    closeExpanded,
    flashKey,
    handleKeyPress,
    isInteractive,
    isOverlayActive,
    powerState,
    terminalInput.length,
  ]);

  const showCompactCanvas = isHeroVisible || isOverlayActive;

  return (
    <>
      <AnimatePresence>
        {isBackdropVisible && (
          <motion.div
            key="victus-backdrop"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: shouldReduceMotion
                ? 0.01
                : phase === "expanding"
                  ? FLIP_OPEN_MS / 1000
                  : FLIP_CLOSE_MS / 1000,
              ease: [0.37, 0, 0.16, 1],
            }}
            onClick={closeExpanded}
            className="fixed inset-0 z-40 bg-[#050608]/90 backdrop-blur-md"
          />
        )}
      </AnimatePresence>

      {/* Normal-flow Hero slot directly below "SHRIYANSH SONI" */}
      <div
        ref={slotRef}
        className="relative mx-auto h-[250px] w-full max-w-[820px] overflow-x-clip sm:h-[380px] md:h-[420px] lg:h-[450px]"
      >
        {webglOk ? (
          <div
            ref={stageRef}
            role={isOverlayActive ? "dialog" : undefined}
            aria-modal={isOverlayActive ? "true" : undefined}
            aria-label={
              isOverlayActive ? "Interactive HP Victus Laptop Portfolio" : undefined
            }
            className={`relative h-full w-full border-0 outline-none will-change-transform ${
              showCompactCanvas
                ? "visible pointer-events-auto"
                : "invisible pointer-events-none"
            }`}
          >
            <Victus3DViewer
              phase={phase}
              isVisible={isHeroVisible}
              allowInteraction={isDesktopInteractive}
              powerState={powerState}
              activeSection={activeSection}
              terminalInput={terminalInput}
              terminalStatus={terminalStatus}
              pressedKeyCode={pressedKeyCode}
              onActivate={openExpanded}
              onFrontAligned={beginExpandFlip}
              onBackdropClick={closeExpanded}
              onSelectSection={setActiveSection}
              onPowerToggle={handlePowerToggle}
              onKeyPress={handleKeyPress}
              onTrackpadClick={() => {
                if (powerState === "on" && isInteractive) {
                  hiddenInputRef.current?.focus();
                  setTerminalStatus("typing ready");
                }
              }}
              onWebGLUnavailable={handleWebGLUnavailable}
            />

            <AnimatePresence>
              {isBackdropVisible && (
                <motion.button
                  key="victus-close-btn"
                  ref={closeButtonRef}
                  type="button"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: shouldReduceMotion ? 0.01 : 0.18 }}
                  onClick={closeExpanded}
                  aria-label="Close interactive laptop view"
                  className="absolute right-2 top-2 z-50 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#D7E2EA]/25 bg-[#12151B]/90 text-[#D7E2EA] backdrop-blur-md transition-colors hover:border-[#D7E2EA]/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7E2EA]/55"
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
                if (!isInteractive) return;
                const nextVal = event.target.value;
                const addedChar = nextVal.slice(-1);
                setTerminalInput(nextVal);
                if (addedChar) flashKey(addedChar);
              }}
              onKeyDown={(event) => {
                if (!isInteractive) return;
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
