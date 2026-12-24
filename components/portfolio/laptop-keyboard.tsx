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
  readonly mode: "compact" | "expanded";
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
  {
    id: "Backspace",
    label: <Delete className="h-2.5 w-2.5 sm:h-3 sm:w-3" />,
    ariaLabel: "Backspace",
    grow: 1.65,
  },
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
  {
    id: "ArrowLeft",
    label: <ArrowLeft className="h-2.5 w-2.5 sm:h-3 sm:w-3" />,
    ariaLabel: "Previous section",
  },
  {
    id: "ArrowUp",
    label: <ArrowUp className="h-2.5 w-2.5 sm:h-3 sm:w-3" />,
    ariaLabel: "Scroll screen up",
  },
  {
    id: "ArrowDown",
    label: <ArrowDown className="h-2.5 w-2.5 sm:h-3 sm:w-3" />,
    ariaLabel: "Scroll screen down",
  },
  {
    id: "ArrowRight",
    label: <ArrowRight className="h-2.5 w-2.5 sm:h-3 sm:w-3" />,
    ariaLabel: "Next section",
  },
];

/**
 * Realistic sculpted HP Victus keyboard deck with natural 3D perspective,
 * visible front aluminum lip thickness, cyan-to-purple backlit keycaps,
 * isolated Power button, VICTUS & hp badges, and reflective trackpad.
 */
export function LaptopKeyboard({
  mode,
  powerState,
  activeKey,
  onKeyPress,
  onPowerToggle,
  onTouchpadClick,
}: LaptopKeyboardProps): JSX.Element {
  const isLit = powerState === "on" || powerState === "booting";
  const isCompact = mode === "compact";

  const renderRow = (keys: readonly KeyDef[], rowIndex: number) => (
    <div
      key={rowIndex}
      className={`flex w-full items-center ${
        isCompact ? "gap-[2px] sm:gap-[3px]" : "gap-[3px] sm:gap-[5px]"
      }`}
    >
      {keys.map((keyDef, keyIdx) => {
        const progress = keyIdx / Math.max(1, keys.length - 1);
        const isPressed =
          activeKey !== null &&
          activeKey.toLowerCase() === keyDef.id.toLowerCase();

        const borderGlow = isLit
          ? progress < 0.4
            ? "rgba(56, 189, 248, 0.45)"
            : progress < 0.72
              ? "rgba(99, 102, 241, 0.45)"
              : "rgba(168, 85, 247, 0.48)"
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
            tabIndex={isCompact ? -1 : 0}
            onClick={(event) => {
              if (!isCompact) {
                event.stopPropagation();
                onKeyPress(keyDef.id);
              }
            }}
            aria-label={keyDef.ariaLabel ?? `Key ${keyDef.id}`}
            style={{
              flexGrow: keyDef.grow ?? 1,
              flexBasis: 0,
              borderColor: isPressed ? "#E0F2FE" : borderGlow,
              boxShadow: isPressed
                ? "0 0 14px rgba(56,189,248,0.65), inset 0 1px 0 rgba(255,255,255,0.4)"
                : isLit
                  ? `0 2px 0 rgba(0,0,0,0.7), 0 0 7px ${
                      progress < 0.5
                        ? "rgba(56,189,248,0.14)"
                        : "rgba(168,85,247,0.14)"
                    }`
                  : "0 1px 0 rgba(0,0,0,0.65)",
            }}
            className={`flex items-center justify-center rounded-[3px] border bg-[#1B1F26] px-0.5 font-mono font-semibold uppercase tracking-wide transition-all duration-100 select-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#38BDF8] ${
              isCompact
                ? "h-3 text-[5px] sm:h-4 sm:text-[6px]"
                : "h-5 rounded-[4px] text-[7px] sm:h-6 sm:rounded-[5px] sm:text-[9px] md:h-7"
            } ${keyTextColor} ${
              isPressed
                ? "translate-y-[1.5px] bg-[#283241] text-white"
                : isCompact
                  ? "pointer-events-none"
                  : "hover:bg-[#242934] active:translate-y-[1.5px]"
            }`}
          >
            {isCompact ? null : keyDef.label}
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="relative mx-auto -mt-[3px] w-full">
      {/* Angled Brushed Aluminum Base Deck */}
      <div
        style={{
          transform: isCompact
            ? "perspective(680px) rotateX(48deg)"
            : "perspective(1100px) rotateX(15deg)",
          transformOrigin: "top center",
        }}
        className={`relative mx-auto w-[104%] -ml-[2%] rounded-b-[14px] rounded-t-[4px] border border-[#3B404A] bg-gradient-to-b from-[#30353E] via-[#23272E] to-[#1A1D23] shadow-[0_18px_36px_rgba(0,0,0,0.7)] ${
          isCompact
            ? "px-3 pb-3 pt-2 sm:px-5 sm:pb-4 sm:pt-2.5"
            : "rounded-b-[18px] px-3 pb-3.5 pt-2.5 sm:px-6 sm:pb-5 sm:pt-3.5"
        }`}
      >
        {/* Subtle top edge chamfer reflection */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"
        />

        {/* Subtle deck diagonal metallic sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-[0.07]"
          style={{
            background:
              "linear-gradient(115deg, rgba(255,255,255,0.5) 0%, rgba(255,255,255,0) 42%, rgba(168,85,247,0.35) 100%)",
          }}
        />

        {/* Speaker Vent Strip + Dedicated Isolated Power Button */}
        <div
          className={`relative z-20 flex items-center justify-between gap-2 ${
            isCompact ? "mb-1.5" : "mb-2 sm:mb-2.5"
          }`}
        >
          <div
            aria-hidden="true"
            className="h-1 flex-1 rounded-full bg-[repeating-linear-gradient(90deg,rgba(0,0,0,0.6)_0px,rgba(0,0,0,0.6)_2px,transparent_2px,transparent_5px)] opacity-85"
          />

          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onPowerToggle();
            }}
            aria-pressed={powerState !== "off"}
            aria-label={powerState === "off" ? "Turn laptop on" : "Turn laptop off"}
            title={powerState === "off" ? "Power On" : "Power Off"}
            className={`group inline-flex shrink-0 items-center gap-1 rounded-full border font-semibold uppercase tracking-[0.14em] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] ${
              isCompact
                ? "px-2 py-0.5 text-[7px] sm:text-[8px]"
                : "px-2.5 py-1 text-[8px] sm:gap-1.5 sm:px-3 sm:text-[9px]"
            } ${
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
            <Power className={isCompact ? "h-2 w-2" : "h-2.5 w-2.5 sm:h-3 sm:w-3"} />
            {!isCompact && (
              <span>{powerState === "off" ? "Power On" : "Power"}</span>
            )}
          </button>
        </div>

        {/* Recessed Keyboard Well */}
        <div
          className={`relative rounded-[6px] border border-black/60 bg-[#13151A] shadow-[inset_0_2px_12px_rgba(0,0,0,0.9)] sm:rounded-[8px] ${
            isCompact ? "p-1 sm:p-1.5" : "p-1.5 sm:p-2"
          }`}
        >
          {/* Under-glow across recessed well when powered on */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-500 ${
              isLit ? "opacity-100" : "opacity-0"
            }`}
            style={{
              background:
                "linear-gradient(90deg, rgba(56,189,248,0.16) 0%, rgba(99,102,241,0.1) 50%, rgba(168,85,247,0.18) 100%)",
            }}
          />
          <div
            className={`relative z-10 flex flex-col ${
              isCompact ? "gap-[2px] sm:gap-[3px]" : "gap-[3px] sm:gap-[5px]"
            }`}
          >
            {renderRow(ROW_TOP, 0)}
            {renderRow(ROW_QWERTY, 1)}
            {renderRow(ROW_HOME, 2)}
            {renderRow(ROW_BOTTOM, 3)}
          </div>
        </div>

        {/* Palm Rest with VICTUS, Reflective Trackpad, and HP badge */}
        <div
          className={`grid grid-cols-12 items-end gap-2 ${
            isCompact ? "mt-2 sm:mt-2.5" : "mt-2.5 sm:mt-3.5"
          }`}
        >
          <div className="col-span-3 flex items-end pb-0.5">
            <span
              className={`font-bold uppercase tracking-[0.28em] text-[#9BAAB5]/80 ${
                isCompact ? "text-[5.5px] sm:text-[7px]" : "text-[7px] sm:text-[9px]"
              }`}
            >
              VICTUS
            </span>
          </div>

          <div className="col-span-6 flex justify-center">
            <button
              type="button"
              tabIndex={isCompact ? -1 : 0}
              onClick={(event) => {
                if (!isCompact) {
                  event.stopPropagation();
                  onTouchpadClick();
                }
              }}
              aria-label="Focus laptop command terminal"
              style={{
                background:
                  "linear-gradient(135deg, #272B33 0%, #1C1F25 55%, #23272F 100%)",
              }}
              className={`w-full max-w-[190px] rounded-[5px] border border-white/[0.1] shadow-[inset_0_1px_4px_rgba(0,0,0,0.65)] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#38BDF8] sm:rounded-[7px] ${
                isCompact
                  ? "pointer-events-none h-6 sm:h-8"
                  : "h-8 hover:border-[#38BDF8]/40 sm:h-11"
              }`}
            />
          </div>

          <div className="col-span-3 flex items-end justify-end pb-0.5">
            <span
              aria-hidden="true"
              className={`flex items-center justify-center rounded-full border border-[#9BAAB5]/45 font-bold italic text-[#9BAAB5]/85 ${
                isCompact
                  ? "h-3 w-3 text-[5.5px] sm:h-3.5 sm:w-3.5 sm:text-[6.5px]"
                  : "h-4 w-4 text-[7px] sm:h-5 sm:w-5 sm:text-[8.5px]"
              }`}
            >
              hp
            </span>
          </div>
        </div>
      </div>

      {/* Physical Front Aluminum Chassis Slab Thickness Lip */}
      <div
        aria-hidden="true"
        className={`relative mx-auto rounded-b-[8px] border-x border-b border-[#0B0D10] bg-gradient-to-b from-[#3A404A] via-[#21252C] to-[#0D0F13] shadow-[0_14px_30px_rgba(0,0,0,0.85)] ${
          isCompact
            ? "-mt-[16px] h-[8px] w-[114%] -ml-[7%] sm:-mt-[22px] sm:h-[10px]"
            : "-mt-[3px] h-[9px] w-[106%] -ml-[3%] sm:h-[12px]"
        }`}
      >
        {/* Front thumb-lift notch + metallic highlight */}
        <div className="mx-auto h-[1px] w-[96%] bg-gradient-to-r from-transparent via-white/30 to-transparent" />
        <div className="mx-auto mt-[1px] h-[3px] w-14 rounded-b-full bg-black/55 sm:w-20" />
      </div>
    </div>
  );
}
