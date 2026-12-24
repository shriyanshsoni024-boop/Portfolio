"use client";

import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Delete,
  Power,
} from "lucide-react";
import type { JSX, ReactNode } from "react";
import type { PowerState } from "@/components/portfolio/laptop-screen";

interface LaptopKeyboardProps {
  readonly powerState: PowerState;
  readonly activeKey: string | null;
  readonly onKeyPress: (key: string) => void;
  readonly onPowerToggle: () => void;
  readonly onTouchpadClick: () => void;
}

interface KeyDef {
  readonly id: string;
  readonly label: ReactNode;
  readonly ariaLabel?: string;
  readonly grow?: number;
}

const ROW_TOP: readonly KeyDef[] = [
  { id: "Escape", label: "ESC", grow: 1.2 },
  { id: "1", label: "1" },
  { id: "2", label: "2" },
  { id: "3", label: "3" },
  { id: "4", label: "4" },
  { id: "5", label: "5" },
  { id: "6", label: "6" },
  { id: "7", label: "7" },
  { id: "8", label: "8" },
  { id: "9", label: "9" },
  { id: "0", label: "0" },
  { id: "Backspace", label: <Delete className="h-2.5 w-2.5 sm:h-3 sm:w-3" />, ariaLabel: "Backspace", grow: 1.65 },
];

const ROW_QWERTY: readonly KeyDef[] = [
  { id: "q", label: "Q" },
  { id: "w", label: "W" },
  { id: "e", label: "E" },
  { id: "r", label: "R" },
  { id: "t", label: "T" },
  { id: "y", label: "Y" },
  { id: "u", label: "U" },
  { id: "i", label: "I" },
  { id: "o", label: "O" },
  { id: "p", label: "P" },
];

const ROW_HOME: readonly KeyDef[] = [
  { id: "a", label: "A" },
  { id: "s", label: "S" },
  { id: "d", label: "D" },
  { id: "f", label: "F" },
  { id: "g", label: "G" },
  { id: "h", label: "H" },
  { id: "j", label: "J" },
  { id: "k", label: "K" },
  { id: "l", label: "L" },
  { id: "Enter", label: "ENTER", grow: 1.85 },
];

const ROW_BOTTOM: readonly KeyDef[] = [
  { id: "z", label: "Z" },
  { id: "x", label: "X" },
  { id: "c", label: "C" },
  { id: "v", label: "V" },
  { id: "b", label: "B" },
  { id: "n", label: "N" },
  { id: "m", label: "M" },
  { id: " ", label: "SPACE", ariaLabel: "Spacebar", grow: 3.1 },
  { id: "ArrowLeft", label: <ArrowLeft className="h-2.5 w-2.5 sm:h-3 sm:w-3" />, ariaLabel: "Previous section" },
  { id: "ArrowUp", label: <ArrowUp className="h-2.5 w-2.5 sm:h-3 sm:w-3" />, ariaLabel: "Scroll screen up" },
  { id: "ArrowDown", label: <ArrowDown className="h-2.5 w-2.5 sm:h-3 sm:w-3" />, ariaLabel: "Scroll screen down" },
  { id: "ArrowRight", label: <ArrowRight className="h-2.5 w-2.5 sm:h-3 sm:w-3" />, ariaLabel: "Next section" },
];

/**
 * Interactive HP Victus laptop base deck featuring a dedicated Power button,
 * cyan-to-purple backlit clickable keycaps, VICTUS & hp badges, and touchpad.
 */
export function LaptopKeyboard({
  powerState,
  activeKey,
  onKeyPress,
  onPowerToggle,
  onTouchpadClick,
}: LaptopKeyboardProps): JSX.Element {
  const isLit = powerState === "on" || powerState === "booting";

  const renderRow = (keys: readonly KeyDef[], rowIndex: number) => (
    <div key={rowIndex} className="flex w-full items-center gap-[3px] sm:gap-[5px]">
      {keys.map((keyDef, keyIdx) => {
        const progress = keyIdx / Math.max(1, keys.length - 1);
        const isPressed =
          activeKey !== null &&
          activeKey.toLowerCase() === keyDef.id.toLowerCase();

        // Cyan left -> Indigo mid -> Purple right RGB backlight matching reference images
        const borderGlow = isLit
          ? progress < 0.4
            ? "rgba(56, 189, 248, 0.42)"
            : progress < 0.72
              ? "rgba(99, 102, 241, 0.42)"
              : "rgba(168, 85, 247, 0.44)"
          : "rgba(255, 255, 255, 0.08)";

        const keyTextColor = isLit
          ? progress < 0.4
            ? "text-[#BAE6FD]"
            : progress < 0.72
              ? "text-[#C7D2FE]"
              : "text-[#E9D5FF]"
          : "text-[#646973]";

        return (
          <button
            key={keyDef.id}
            type="button"
            onClick={() => onKeyPress(keyDef.id)}
            aria-label={keyDef.ariaLabel ?? `Key ${keyDef.id}`}
            style={{
              flexGrow: keyDef.grow ?? 1,
              flexBasis: 0,
              borderColor: isPressed ? "#E0F2FE" : borderGlow,
              boxShadow: isPressed
                ? "0 0 14px rgba(56,189,248,0.65), inset 0 1px 0 rgba(255,255,255,0.4)"
                : isLit
                  ? `0 2px 0 rgba(0,0,0,0.65), 0 0 8px ${
                      progress < 0.5
                        ? "rgba(56,189,248,0.12)"
                        : "rgba(168,85,247,0.12)"
                    }`
                  : "0 1px 0 rgba(0,0,0,0.6)",
            }}
            className={`flex h-5 items-center justify-center rounded-[4px] border bg-[#1B1E24] px-0.5 font-mono text-[7px] font-semibold uppercase tracking-wide transition-all duration-100 select-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#38BDF8] sm:h-6 sm:rounded-[5px] sm:text-[9px] md:h-7 ${keyTextColor} ${
              isPressed
                ? "translate-y-[1.5px] bg-[#283241] text-white"
                : "hover:bg-[#232730] active:translate-y-[1.5px]"
            }`}
          >
            {keyDef.label}
          </button>
        );
      })}
    </div>
  );

  return (
    <div
      style={{
        transform: "perspective(950px) rotateX(24deg)",
        transformOrigin: "top center",
      }}
      className="relative mx-auto -mt-[2px] w-[103%] -ml-[1.5%] rounded-b-[16px] rounded-t-[6px] border border-[#2D323A] bg-gradient-to-b from-[#2A2E35] via-[#22252B] to-[#1A1C21] px-3 pb-3.5 pt-2.5 shadow-[0_26px_54px_rgba(0,0,0,0.82)] sm:rounded-b-[20px] sm:px-6 sm:pb-5 sm:pt-3.5"
    >
      {/* Subtle top edge bevel */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
      />

      {/* Speaker Vent Strip + Dedicated Power Button */}
      <div className="mb-2 flex items-center justify-between gap-2 sm:mb-2.5">
        <div
          aria-hidden="true"
          className="h-1.5 flex-1 rounded-full bg-[repeating-linear-gradient(90deg,rgba(0,0,0,0.55)_0px,rgba(0,0,0,0.55)_2px,transparent_2px,transparent_6px)] opacity-80"
        />

        <button
          type="button"
          onClick={onPowerToggle}
          aria-pressed={powerState !== "off"}
          aria-label={
            powerState === "off"
              ? "Turn laptop on"
              : "Turn laptop off"
          }
          title={powerState === "off" ? "Power On" : "Power Off"}
          className={`group inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[8px] font-semibold uppercase tracking-[0.16em] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] sm:px-3 sm:py-1 sm:text-[9px] ${
            isLit
              ? "border-[#38BDF8]/55 bg-[#121924] text-[#D7E2EA] shadow-[0_0_16px_rgba(56,189,248,0.28)] hover:border-[#A855F7]"
              : "border-white/15 bg-[#14161B] text-[#8B95A0] hover:border-[#38BDF8]/60 hover:text-white"
          }`}
        >
          <span
            aria-hidden="true"
            className={`h-1.5 w-1.5 rounded-full transition-colors ${
              powerState === "booting"
                ? "animate-pulse bg-[#A855F7]"
                : powerState === "on"
                  ? "bg-[#38BDF8] shadow-[0_0_8px_#38BDF8]"
                  : "bg-[#4B5563]"
            }`}
          />
          <Power className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
          <span>{powerState === "off" ? "Power On" : "Power"}</span>
        </button>
      </div>

      {/* Recessed Keyboard Well */}
      <div className="relative rounded-[8px] border border-black/50 bg-[#14161A] p-1.5 shadow-[inset_0_2px_10px_rgba(0,0,0,0.85)] sm:rounded-[10px] sm:p-2">
        {/* Soft keyboard under-glow when powered on */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 rounded-[8px] transition-opacity duration-500 sm:rounded-[10px] ${
            isLit ? "opacity-100" : "opacity-0"
          }`}
          style={{
            background:
              "linear-gradient(90deg, rgba(56,189,248,0.12) 0%, rgba(99,102,241,0.08) 50%, rgba(168,85,247,0.14) 100%)",
          }}
        />
        <div className="relative z-10 flex flex-col gap-[3px] sm:gap-[5px]">
          {renderRow(ROW_TOP, 0)}
          {renderRow(ROW_QWERTY, 1)}
          {renderRow(ROW_HOME, 2)}
          {renderRow(ROW_BOTTOM, 3)}
        </div>
      </div>

      {/* Palm Rest with VICTUS, Touchpad, and HP badge */}
      <div className="mt-2.5 grid grid-cols-12 items-end gap-2 sm:mt-3.5">
        <div className="col-span-3 flex items-end pb-1">
          <span className="text-[7px] font-bold uppercase tracking-[0.28em] text-[#9BAAB5]/75 sm:text-[9px]">
            VICTUS
          </span>
        </div>

        <div className="col-span-6 flex justify-center">
          <button
            type="button"
            onClick={onTouchpadClick}
            aria-label="Focus laptop command terminal"
            className="h-8 w-full max-w-[190px] rounded-[6px] border border-white/[0.08] bg-[#1D2026] shadow-[inset_0_1px_3px_rgba(0,0,0,0.65)] transition-colors hover:border-[#38BDF8]/35 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#38BDF8] sm:h-11 sm:rounded-[8px]"
          />
        </div>

        <div className="col-span-3 flex items-end justify-end pb-0.5">
          <span
            aria-hidden="true"
            className="flex h-4 w-4 items-center justify-center rounded-full border border-[#9BAAB5]/45 text-[7px] font-bold italic text-[#9BAAB5]/80 sm:h-5 sm:w-5 sm:text-[8.5px]"
          >
            hp
          </span>
        </div>
      </div>
    </div>
  );
}
