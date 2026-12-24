"use client";

import { Power } from "lucide-react";
import type { JSX } from "react";
import type { PowerState } from "@/components/portfolio/laptop-screen";

interface LaptopShellControlsProps {
  readonly mode: "compact" | "expanded";
  readonly powerState: PowerState;
  readonly activeKey: string | null;
  readonly onKeyPress: (key: string) => void;
  readonly onPowerToggle: () => void;
  readonly onTouchpadClick: () => void;
}

interface KeyHitbox {
  readonly id: string;
  readonly label: string;
  readonly left: number;
  readonly top?: number;
  readonly width: number;
  readonly height?: number;
}

/**
 * Evenly distributes key hitboxes across a single keyboard row matching the
 * photographed HP Victus shell's exact percentage coordinates.
 */
function buildRow(
  keys: readonly { id: string; label?: string; grow?: number }[],
  startLeft: number,
  endRight: number
): readonly KeyHitbox[] {
  const totalGrow = keys.reduce((acc, k) => acc + (k.grow ?? 1), 0);
  const span = endRight - startLeft;
  return keys.reduce<KeyHitbox[]>((acc, k) => {
    const prev = acc[acc.length - 1];
    const left = prev ? prev.left + prev.width : startLeft;
    const width = ((k.grow ?? 1) / totalGrow) * span;
    acc.push({ id: k.id, label: k.label ?? `Key ${k.id}`, left, width });
    return acc;
  }, []);
}

const KEY_ROWS: readonly {
  readonly top: number;
  readonly height: number;
  readonly keys: readonly KeyHitbox[];
}[] = [
  // Function / Esc row (Escape sits at left; dedicated Power button sits on upper-right deck)
  {
    top: 68.1,
    height: 1.5,
    keys: [{ id: "Escape", label: "Escape", left: 13.8, width: 3.1 }],
  },
  // Number row: 1–0 + Backspace
  {
    top: 69.9,
    height: 1.9,
    keys: buildRow(
      [
        { id: "1" },
        { id: "2" },
        { id: "3" },
        { id: "4" },
        { id: "5" },
        { id: "6" },
        { id: "7" },
        { id: "8" },
        { id: "9" },
        { id: "0" },
        { id: "Backspace", label: "Backspace", grow: 1.85 },
      ],
      17.6,
      74.6
    ),
  },
  // QWERTY row
  {
    top: 72.1,
    height: 1.9,
    keys: buildRow(
      [
        { id: "q" },
        { id: "w" },
        { id: "e" },
        { id: "r" },
        { id: "t" },
        { id: "y" },
        { id: "u" },
        { id: "i" },
        { id: "o" },
        { id: "p" },
      ],
      18.2,
      60.4
    ),
  },
  // ASDF + Enter row
  {
    top: 74.3,
    height: 1.9,
    keys: buildRow(
      [
        { id: "a" },
        { id: "s" },
        { id: "d" },
        { id: "f" },
        { id: "g" },
        { id: "h" },
        { id: "j" },
        { id: "k" },
        { id: "l" },
        { id: "Enter", label: "Enter", grow: 3.3 },
      ],
      18.8,
      75.5
    ),
  },
  // ZXCV row
  {
    top: 76.6,
    height: 1.9,
    keys: buildRow(
      [
        { id: "z" },
        { id: "x" },
        { id: "c" },
        { id: "v" },
        { id: "b" },
        { id: "n" },
        { id: "m" },
      ],
      20.5,
      51.0
    ),
  },
  // Spacebar + stacked Victus arrow cluster
  {
    top: 79.3,
    height: 2.3,
    keys: [
      { id: " ", label: "Spacebar", left: 29.0, width: 23.8 },
      { id: "ArrowLeft", label: "Previous section", left: 62.6, width: 4.1 },
      {
        id: "ArrowUp",
        label: "Scroll screen up",
        left: 67.0,
        top: 78.7,
        width: 4.2,
        height: 1.6,
      },
      {
        id: "ArrowDown",
        label: "Scroll screen down",
        left: 67.0,
        top: 80.4,
        width: 4.2,
        height: 1.6,
      },
      { id: "ArrowRight", label: "Next section", left: 71.4, width: 4.2 },
    ],
  },
];

/**
 * Transparent accessible React hit-area controls layered directly over the
 * photorealistic Victus shell's RGB keyboard, Power key position, and trackpad.
 * Never flattens controls into the image; shows luminous feedback on press.
 */
export function LaptopKeyboard({
  mode,
  powerState,
  activeKey,
  onKeyPress,
  onPowerToggle,
  onTouchpadClick,
}: LaptopShellControlsProps): JSX.Element {
  const isCompact = mode === "compact";
  const isLit = powerState === "on" || powerState === "booting";

  return (
    <div className="pointer-events-none absolute inset-0 z-20">
      {/* Subtle dark dim mask over the pictured RGB keyboard when powered off */}
      <div
        aria-hidden="true"
        style={{
          left: "9.8%",
          top: "67.8%",
          width: "80.6%",
          height: "15.1%",
          clipPath: "polygon(3.5% 0%, 96.5% 0%, 100% 100%, 0% 100%)",
        }}
        className={`pointer-events-none absolute bg-[#050608] transition-opacity duration-500 ${
          isLit ? "opacity-0" : "opacity-65"
        }`}
      />

      {/* Dedicated Accessible Power Button on upper-right base deck */}
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          onPowerToggle();
        }}
        aria-pressed={powerState !== "off"}
        aria-label={powerState === "off" ? "Turn laptop on" : "Turn laptop off"}
        title={powerState === "off" ? "Power On" : "Power Off"}
        style={{ left: "84.5%", top: "66.2%" }}
        className={`pointer-events-auto absolute inline-flex -translate-x-1/2 -translate-y-1/2 items-center gap-1 rounded-full border bg-[#12151B]/95 font-semibold uppercase tracking-[0.14em] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] ${
          isCompact
            ? "px-1.5 py-0.5 text-[6px] sm:px-2 sm:py-0.5 sm:text-[7px]"
            : "px-2.5 py-1 text-[8px] sm:px-3 sm:text-[9px]"
        } ${
          isLit
            ? "border-[#38BDF8]/65 text-[#E0F2FE] shadow-[0_0_16px_rgba(56,189,248,0.35)] hover:border-[#A855F7]"
            : "border-white/20 text-[#9BAAB5] hover:border-[#38BDF8]/70 hover:text-white"
        }`}
      >
        <span
          aria-hidden="true"
          className={`h-1.5 w-1.5 rounded-full ${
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

      {/* Transparent Clickable Key Hitboxes aligned directly over pictured RGB keys */}
      {!isCompact &&
        KEY_ROWS.map((row) =>
          row.keys.map((key) => {
            const isPressed =
              activeKey !== null &&
              activeKey.toLowerCase() === key.id.toLowerCase();

            return (
              <button
                key={`${row.top}-${key.id}`}
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  onKeyPress(key.id);
                }}
                aria-label={key.label}
                style={{
                  left: `${key.left}%`,
                  top: `${key.top ?? row.top}%`,
                  width: `${key.width}%`,
                  height: `${key.height ?? row.height}%`,
                }}
                className={`pointer-events-auto absolute rounded-[3px] transition-all duration-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#38BDF8] ${
                  isPressed
                    ? "bg-[#38BDF8]/40 ring-1 ring-[#E0F2FE] shadow-[0_0_16px_rgba(56,189,248,0.85)]"
                    : "bg-transparent hover:bg-white/[0.12] hover:ring-1 hover:ring-[#38BDF8]/55 active:bg-[#38BDF8]/35"
                }`}
              />
            );
          })
        )}

      {/* Visual press flash overlay in compact mode when active key pressed */}
      {isCompact &&
        activeKey !== null &&
        KEY_ROWS.flatMap((row) =>
          row.keys
            .filter((key) => key.id.toLowerCase() === activeKey.toLowerCase())
            .map((key) => (
              <span
                key={`flash-${key.id}`}
                aria-hidden="true"
                style={{
                  left: `${key.left}%`,
                  top: `${key.top ?? row.top}%`,
                  width: `${key.width}%`,
                  height: `${key.height ?? row.height}%`,
                }}
                className="pointer-events-none absolute rounded-[2px] bg-[#38BDF8]/45 shadow-[0_0_12px_rgba(56,189,248,0.8)]"
              />
            ))
        )}

      {/* Transparent Clickable Centered Trackpad */}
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
          left: "26.6%",
          top: "83.2%",
          width: "32.5%",
          height: "11.8%",
        }}
        className={`absolute rounded-[6px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] ${
          isCompact
            ? "pointer-events-none"
            : "pointer-events-auto hover:bg-[#38BDF8]/[0.06] hover:ring-1 hover:ring-[#38BDF8]/35 active:bg-[#38BDF8]/[0.12]"
        }`}
      />
    </div>
  );
}
