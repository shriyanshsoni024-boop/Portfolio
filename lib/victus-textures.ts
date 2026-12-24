import {
  CONTACT_CHANNELS,
  FOCUS_AREAS,
  JOURNEY_MILESTONES,
  SELECTED_PROJECTS,
  SITE_META,
} from "@/lib/portfolio-data";
import type {
  PowerState,
  ScreenSectionId,
} from "@/components/portfolio/laptop-screen";

export interface KeyCapSpec {
  readonly x: number; // normalized center (-0.5..0.5) inside deck width
  readonly z: number; // normalized center (-0.5..0.5) inside deck depth
  readonly w: number; // width fraction of deck width
  readonly d: number; // depth fraction of deck depth
  readonly row: number;
  readonly colorT: number; // 0 (cyan) -> 1 (purple)
  readonly label?: string;
  readonly code?: string;
  readonly isPower?: boolean;
}

export interface ScreenHitRegion {
  readonly id: string;
  readonly x: number; // in 1088x612 canvas pixels
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

export const SCREEN_CANVAS_W = 1088;
export const SCREEN_CANVAS_H = 612;

/**
 * Shared clickable hit regions on the 1088×612 live 3D display texture.
 * Guarantees pixel-exact alignment between drawn UI and Three.js raycasting.
 */
export const SCREEN_NAV_TABS: readonly {
  readonly id: ScreenSectionId;
  readonly label: string;
  readonly x: number;
}[] = [
  { id: "home", label: "Home", x: 330 },
  { id: "about", label: "About", x: 412 },
  { id: "build", label: "Build", x: 494 },
  { id: "work", label: "Work", x: 576 },
  { id: "journey", label: "Journey", x: 658 },
  { id: "contact", label: "Contact", x: 740 },
] as const;

export function getScreenHitRegions(
  activeSection: ScreenSectionId
): readonly ScreenHitRegion[] {
  const regions: ScreenHitRegion[] = [
    { id: "nav:home", x: 36, y: 10, w: 96, h: 44 },
    ...SCREEN_NAV_TABS.map((t) => ({
      id: `nav:${t.id}`,
      x: t.x - 36,
      y: 10,
      w: 72,
      h: 44,
    })),
    { id: "link:github", x: SCREEN_CANVAS_W - 156, y: 12, w: 112, h: 40 },
    { id: "terminal:focus", x: 18, y: SCREEN_CANVAS_H - 52, w: SCREEN_CANVAS_W - 36, h: 52 },
  ];

  if (activeSection === "home") {
    regions.push(
      { id: "nav:work", x: SCREEN_CANVAS_W / 2 - 186, y: 382, w: 174, h: 50 },
      { id: "nav:about", x: SCREEN_CANVAS_W / 2 + 12, y: 382, w: 172, h: 50 }
    );
  } else if (activeSection === "work") {
    regions.push({
      id: "link:repo",
      x: 76,
      y: 222,
      w: SCREEN_CANVAS_W - 152,
      h: 248,
    });
  } else if (activeSection === "contact") {
    CONTACT_CHANNELS.forEach((ch, idx) => {
      regions.push({
        id: `contact:${ch.index}`,
        x: 76,
        y: 236 + idx * 84,
        w: SCREEN_CANVAS_W - 152,
        h: 66,
      });
    });
  }

  return regions;
}

/**
 * Generates fine brushed anodized graphite aluminum canvas texture.
 */
export function createBrushedMetalCanvas(
  width = 512,
  height = 512,
  baseHex = "#242830"
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, width, height);

  let seed = 2026;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  // Ultra-fine horizontal grain (subtle, never streaky or painted-looking)
  for (let i = 0; i < 2200; i++) {
    const y = rand() * height;
    const x = rand() * width;
    const len = 24 + rand() * 160;
    const alpha = 0.008 + rand() * 0.018;
    ctx.strokeStyle =
      rand() > 0.5
        ? `rgba(255,255,255,${alpha})`
        : `rgba(0,0,0,${alpha * 1.5})`;
    ctx.lineWidth = 0.5 + rand() * 0.7;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y);
    ctx.stroke();
  }

  return canvas;
}

/**
 * Generates subtle roughness variation map for believable graphite anodizing.
 */
export function createRoughnessCanvas(
  width = 512,
  height = 512,
  baseVal = 104
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  ctx.fillStyle = `rgb(${baseVal},${baseVal},${baseVal})`;
  ctx.fillRect(0, 0, width, height);

  let seed = 7777;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  for (let i = 0; i < 1200; i++) {
    const y = rand() * height;
    const delta = Math.floor((rand() - 0.5) * 26);
    const v = Math.max(48, Math.min(182, baseVal + delta));
    ctx.fillStyle = `rgba(${v},${v},${v},0.18)`;
    ctx.fillRect(0, y, width, 1 + rand() * 1.2);
  }
  return canvas;
}

/**
 * Builds smaller, flatter, closely spaced HP Victus 16 chiclet keys with
 * realistic spacing, proper widths, dedicated Power key, and 4-column numpad.
 */
export function buildVictusKeySpecs(): readonly KeyCapSpec[] {
  const specs: KeyCapSpec[] = [];

  const wellLeft = -0.442;
  const wellRight = 0.442;
  const wellTop = -0.352;
  const wellBottom = 0.056;
  const gapX = 0.0036;
  const gapZ = 0.0058;

  const mainW = (wellRight - wellLeft) * 0.782;
  const numpadLeft = wellLeft + mainW + 0.011;
  const numpadW = wellRight - numpadLeft;

  const rowWeights = [0.64, 1, 1, 1, 1, 1];
  const totalWeight = rowWeights.reduce((a, b) => a + b, 0);
  const availD = wellBottom - wellTop - gapZ * (rowWeights.length - 1);

  const rowZ: { center: number; depth: number }[] = [];
  let cursorZ = wellTop;
  rowWeights.forEach((w) => {
    const depth = (w / totalWeight) * availD;
    rowZ.push({ center: cursorZ + depth / 2, depth });
    cursorZ += depth + gapZ;
  });

  const addRow = (
    rowIdx: number,
    units: readonly { u: number; label?: string; code?: string; isPower?: boolean }[],
    startX: number,
    spanW: number
  ) => {
    const totalU = units.reduce((acc, k) => acc + k.u, 0);
    const totalGaps = gapX * (units.length - 1);
    const unitW = (spanW - totalGaps) / totalU;
    let cx = startX;
    units.forEach((k) => {
      const kw = k.u * unitW;
      const centerX = cx + kw / 2;
      specs.push({
        x: centerX,
        z: rowZ[rowIdx].center,
        w: kw,
        d: rowZ[rowIdx].depth,
        row: rowIdx,
        colorT: Math.max(0, Math.min(1, (centerX - wellLeft) / (wellRight - wellLeft))),
        label: k.label,
        code: k.code,
        isPower: k.isPower,
      });
      cx += kw + gapX;
    });
  };

  // Row 0: Fn strip (includes physical HP Victus Power key between F12 & Delete!)
  addRow(
    0,
    [
      { u: 1.05, label: "ESC", code: "Escape" },
      { u: 0.9, label: "F1" },
      { u: 0.9, label: "F2" },
      { u: 0.9, label: "F3" },
      { u: 0.9, label: "F4" },
      { u: 0.9, label: "F5" },
      { u: 0.9, label: "F6" },
      { u: 0.9, label: "F7" },
      { u: 0.9, label: "F8" },
      { u: 0.9, label: "F9" },
      { u: 0.9, label: "F10" },
      { u: 0.9, label: "F11" },
      { u: 0.9, label: "F12" },
      { u: 1.0, label: "⏻", code: "Power", isPower: true },
      { u: 0.95, label: "DEL", code: "Backspace" },
    ],
    wellLeft,
    mainW
  );

  // Row 1: Number row
  addRow(
    1,
    [
      { u: 0.85, label: "`", code: "`" },
      { u: 1, label: "1", code: "1" },
      { u: 1, label: "2", code: "2" },
      { u: 1, label: "3", code: "3" },
      { u: 1, label: "4", code: "4" },
      { u: 1, label: "5", code: "5" },
      { u: 1, label: "6", code: "6" },
      { u: 1, label: "7", code: "7" },
      { u: 1, label: "8", code: "8" },
      { u: 1, label: "9", code: "9" },
      { u: 1, label: "0", code: "0" },
      { u: 1, label: "-", code: "-" },
      { u: 1, label: "=", code: "=" },
      { u: 1.95, label: "⌫", code: "Backspace" },
    ],
    wellLeft,
    mainW
  );

  // Row 2: QWERTY
  addRow(
    2,
    [
      { u: 1.5, label: "TAB" },
      { u: 1, label: "Q", code: "q" },
      { u: 1, label: "W", code: "w" },
      { u: 1, label: "E", code: "e" },
      { u: 1, label: "R", code: "r" },
      { u: 1, label: "T", code: "t" },
      { u: 1, label: "Y", code: "y" },
      { u: 1, label: "U", code: "u" },
      { u: 1, label: "I", code: "i" },
      { u: 1, label: "O", code: "o" },
      { u: 1, label: "P", code: "p" },
      { u: 1, label: "[", code: "[" },
      { u: 1, label: "]", code: "]" },
      { u: 1.3, label: "\\", code: "\\" },
    ],
    wellLeft,
    mainW
  );

  // Row 3: ASDF + Enter
  addRow(
    3,
    [
      { u: 1.85, label: "CAPS" },
      { u: 1, label: "A", code: "a" },
      { u: 1, label: "S", code: "s" },
      { u: 1, label: "D", code: "d" },
      { u: 1, label: "F", code: "f" },
      { u: 1, label: "G", code: "g" },
      { u: 1, label: "H", code: "h" },
      { u: 1, label: "J", code: "j" },
      { u: 1, label: "K", code: "k" },
      { u: 1, label: "L", code: "l" },
      { u: 1, label: ";", code: ";" },
      { u: 1, label: "'", code: "'" },
      { u: 2.0, label: "ENTER", code: "Enter" },
    ],
    wellLeft,
    mainW
  );

  // Row 4: ZXCV
  addRow(
    4,
    [
      { u: 2.35, label: "SHIFT" },
      { u: 1, label: "Z", code: "z" },
      { u: 1, label: "X", code: "x" },
      { u: 1, label: "C", code: "c" },
      { u: 1, label: "V", code: "v" },
      { u: 1, label: "B", code: "b" },
      { u: 1, label: "N", code: "n" },
      { u: 1, label: "M", code: "m" },
      { u: 1, label: ",", code: "," },
      { u: 1, label: ".", code: "." },
      { u: 1, label: "/", code: "/" },
      { u: 2.5, label: "SHIFT" },
    ],
    wellLeft,
    mainW
  );

  // Row 5: Modifiers + Spacebar + Arrows
  addRow(
    5,
    [
      { u: 1.2, label: "CTRL" },
      { u: 1.0, label: "FN" },
      { u: 1.1, label: "⊞" },
      { u: 1.1, label: "ALT" },
      { u: 5.5, label: "", code: " " },
      { u: 1.05, label: "ALT" },
      { u: 1.1, label: "CTRL" },
      { u: 0.98, label: "◄", code: "ArrowLeft" },
      { u: 0.98, label: "▼", code: "ArrowDown" },
      { u: 0.98, label: "►", code: "ArrowRight" },
    ],
    wellLeft,
    mainW
  );

  // Numpad
  addRow(0, [{ u: 1, label: "HOME" }, { u: 1, label: "END" }, { u: 1, label: "PGUP" }, { u: 1, label: "PGDN" }], numpadLeft, numpadW);
  addRow(1, [{ u: 1, label: "NUM" }, { u: 1, label: "/" }, { u: 1, label: "*" }, { u: 1, label: "-" }], numpadLeft, numpadW);
  addRow(2, [{ u: 1, label: "7", code: "7" }, { u: 1, label: "8", code: "8" }, { u: 1, label: "9", code: "9" }, { u: 1, label: "+" }], numpadLeft, numpadW);
  addRow(3, [{ u: 1, label: "4", code: "4" }, { u: 1, label: "5", code: "5" }, { u: 1, label: "6", code: "6" }, { u: 1, label: "+" }], numpadLeft, numpadW);
  addRow(4, [{ u: 1, label: "1", code: "1" }, { u: 1, label: "2", code: "2" }, { u: 1, label: "3", code: "3" }, { u: 1, label: "ENT", code: "Enter" }], numpadLeft, numpadW);
  addRow(5, [{ u: 2, label: "0", code: "0" }, { u: 1, label: "." }, { u: 1, label: "ENT", code: "Enter" }], numpadLeft, numpadW);

  return specs;
}

/**
 * Generates high-resolution base deck texture + restrained under-key RGB glow.
 */
export function createDeckTextures(
  keySpecs: readonly KeyCapSpec[],
  width = 1600,
  height = 1120
): {
  mapCanvas: HTMLCanvasElement;
  emissiveCanvas: HTMLCanvasElement;
  legendsCanvas: HTMLCanvasElement;
} {
  const mapCanvas = createBrushedMetalCanvas(width, height, "#23272F");
  const ctx = mapCanvas.getContext("2d");

  const emissiveCanvas = document.createElement("canvas");
  emissiveCanvas.width = width;
  emissiveCanvas.height = height;
  const ectx = emissiveCanvas.getContext("2d");

  // Separate transparent overlay canvas drawn flat over the raised chiclet tops
  // so every printed key legend is ultra-crisp, readable, and never blurry!
  const legendsCanvas = document.createElement("canvas");
  legendsCanvas.width = width;
  legendsCanvas.height = height;
  const lctx = legendsCanvas.getContext("2d");

  if (!ctx || !ectx || !lctx) {
    return { mapCanvas, emissiveCanvas, legendsCanvas };
  }

  ectx.fillStyle = "#000000";
  ectx.fillRect(0, 0, width, height);

  // Subtle recessed micro-perforated speaker vent bar above keyboard
  const ventX = Math.round(width * 0.062);
  const ventW = Math.round(width * 0.876);
  const ventY = Math.round(height * 0.072);
  ctx.fillStyle = "#12151A";
  ctx.beginPath();
  ctx.roundRect(ventX, ventY, ventW, 20, 8);
  ctx.fill();
  ctx.fillStyle = "#1A1E25";
  for (let x = ventX + 10; x < ventX + ventW - 10; x += 8) {
    ctx.fillRect(x, ventY + 5, 3, 10);
  }

  // Fine recessed dark keyboard well seam
  const wx = (0.5 - 0.45) * width;
  const ww = 0.9 * width;
  const wy = (0.5 - 0.362) * height;
  const wh = 0.43 * height;
  ctx.fillStyle = "#111318";
  ctx.beginPath();
  ctx.roundRect(wx, wy, ww, wh, 12);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.05)";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Subtle, restrained under-key RGB glow (confined neatly under key gaps)
  keySpecs.forEach((k) => {
    const px = (k.x + 0.5) * width;
    const pz = (k.z + 0.5) * height;
    const pw = k.w * width;
    const pd = k.d * height;

    const r = Math.round(56 + k.colorT * (168 - 56));
    const g = Math.round(189 + k.colorT * (85 - 189));
    const b = Math.round(248 + k.colorT * (247 - 248));

    ectx.strokeStyle = `rgba(${r},${g},${b},0.36)`;
    ectx.lineWidth = 2.2;
    ectx.beginPath();
    ectx.roundRect(px - pw / 2, pz - pd / 2, pw, pd, 6);
    ectx.stroke();

    if (k.label) {
      lctx.fillStyle = k.isPower ? "#7DD3FC" : "rgba(226, 234, 240, 0.8)";
      const isLong = k.label.length > 2;
      const fontSize = k.row === 0 ? (isLong ? 10.5 : 13) : isLong ? 11.5 : 17.5;
      lctx.font = `600 ${fontSize}px ui-sans-serif, system-ui, sans-serif`;
      lctx.textAlign = "center";
      lctx.textBaseline = "middle";
      lctx.fillText(k.label, px, pz + 0.5);
    }
  });

  // Recessed trackpad subtle bevel seam
  const tpx = Math.round(width * 0.278);
  const tpy = Math.round(height * 0.638);
  const tpw = Math.round(width * 0.36);
  const tph = Math.round(height * 0.275);
  ctx.fillStyle = "#1B1E24";
  ctx.beginPath();
  ctx.roundRect(tpx, tpy, tpw, tph, 14);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.1)";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Subtle palm-rest silkscreen marks at realistic scale
  ctx.fillStyle = "rgba(215,226,234,0.68)";
  ctx.font = "700 26px ui-sans-serif, system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("V I C T U S", width * 0.068, height * 0.685);

  const hx = width * 0.884;
  const hy = height * 0.785;
  ctx.strokeStyle = "rgba(215,226,234,0.52)";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(hx, hy, 28, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "rgba(215,226,234,0.72)";
  ctx.font = "italic 700 26px ui-sans-serif, system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("hp", hx, hy + 1);

  return { mapCanvas, emissiveCanvas, legendsCanvas };
}

/**
 * Distinct matte graphite back lid texture (never mirrors the front).
 */
export function createBackLidCanvas(
  width = 1024,
  height = 640
): HTMLCanvasElement {
  const canvas = createBrushedMetalCanvas(width, height, "#1D2128");
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, "rgba(255,255,255,0.035)");
  grad.addColorStop(0.5, "rgba(255,255,255,0)");
  grad.addColorStop(1, "rgba(187,204,215,0.03)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  const bGrad = ctx.createLinearGradient(0, height - 34, 0, height);
  bGrad.addColorStop(0, "rgba(0,0,0,0)");
  bGrad.addColorStop(1, "rgba(0,0,0,0.36)");
  ctx.fillStyle = bGrad;
  ctx.fillRect(0, height - 34, width, 34);
  return canvas;
}

/**
 * Generates subtle micro-grain bump/roughness canvas so brushed graphite metal
 * catches soft, realistic grazing reflections instead of looking like plastic.
 */
export function createBrushedBumpCanvas(
  width = 512,
  height = 512
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  ctx.fillStyle = "rgb(128,128,128)";
  ctx.fillRect(0, 0, width, height);

  let seed = 4242;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  for (let i = 0; i < 2400; i++) {
    const y = rand() * height;
    const x = rand() * width;
    const len = 32 + rand() * 180;
    const v = 104 + Math.floor(rand() * 48);
    ctx.strokeStyle = `rgba(${v},${v},${v},0.3)`;
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y);
    ctx.stroke();
  }
  return canvas;
}

/**
 * Generates distinct underside panel with cooling intake grille, flanking
 * speaker slits, chassis screws, and subtle etched Victus 16 label.
 */
export function createBottomPanelCanvas(
  width = 1024,
  height = 720
): HTMLCanvasElement {
  const canvas = createBrushedMetalCanvas(width, height, "#171A20");
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const gx = 132;
  const gy = 112;
  const gw = width - 264;
  const gh = 220;
  ctx.fillStyle = "#0B0D10";
  ctx.beginPath();
  ctx.roundRect(gx, gy, gw, gh, 20);
  ctx.fill();

  ctx.fillStyle = "#1E222A";
  for (let row = 0; row < 12; row++) {
    for (let col = 0; col < 38; col++) {
      ctx.beginPath();
      ctx.roundRect(gx + 14 + col * 19.3, gy + 15 + row * 16.2, 12, 7.5, 3);
      ctx.fill();
    }
  }

  [gx + 190, gx + gw - 190].forEach((fx) => {
    const fg = ctx.createRadialGradient(fx, gy + gh / 2, 14, fx, gy + gh / 2, 86);
    fg.addColorStop(0, "rgba(0,0,0,0.68)");
    fg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(fx, gy + gh / 2, 86, 0, Math.PI * 2);
    ctx.fill();
  });

  [
    [54, 48],
    [width - 54, 48],
    [54, height * 0.5],
    [width - 54, height * 0.5],
    [54, height - 48],
    [width - 54, height - 48],
    [width / 2, 48],
    [width / 2, height - 48],
  ].forEach(([sx, sy]) => {
    ctx.fillStyle = "#090B0D";
    ctx.beginPath();
    ctx.arc(sx, sy, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.14)";
    ctx.lineWidth = 1;
    ctx.stroke();
  });

  // Subtle dual front speaker slit vents near front underside bevel
  [124, width - 264].forEach((sx) => {
    ctx.fillStyle = "#0B0D10";
    ctx.beginPath();
    ctx.roundRect(sx, height - 68, 140, 14, 7);
    ctx.fill();
    ctx.fillStyle = "#1D2129";
    for (let x = sx + 10; x < sx + 130; x += 10) {
      ctx.fillRect(x, height - 64, 5, 6);
    }
  });

  ctx.fillStyle = "rgba(215,226,234,0.2)";
  ctx.font = "600 16px ui-sans-serif, system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("VICTUS BY HP · 16-INCH SERIES", width / 2, height - 150);
  ctx.font = "400 12px ui-monospace, monospace";
  ctx.fillStyle = "rgba(215,226,234,0.13)";
  ctx.fillText("SHRIYANSH SONI · PORTFOLIO EDITION", width / 2, height - 122);
  return canvas;
}

/**
 * Draws the live Shriyansh Soni portfolio interface flush edge-to-edge on the
 * 16:9 (1088×612) canvas texture mapped directly onto the 3D Victus screen.
 */
export function drawScreenCanvas(
  canvas: HTMLCanvasElement,
  state: {
    powerState: PowerState;
    activeSection: ScreenSectionId;
    terminalInput: string;
    terminalStatus: string;
    bootProgress: number;
  }
): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const W = canvas.width;
  const H = canvas.height;

  ctx.fillStyle = "#0B0E14";
  ctx.fillRect(0, 0, W, H);

  if (state.powerState === "off") {
    ctx.fillStyle = "#07090C";
    ctx.fillRect(0, 0, W, H);
    const sheen = ctx.createLinearGradient(0, 0, W, H);
    sheen.addColorStop(0, "rgba(255,255,255,0.035)");
    sheen.addColorStop(0.45, "rgba(255,255,255,0)");
    sheen.addColorStop(1, "rgba(187,204,215,0.02)");
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "rgba(187,204,215,0.34)";
    ctx.font = "600 17px ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("POWERED OFF · PRESS ⏻ TO BOOT", W / 2, H / 2);
    return;
  }

  if (state.powerState === "booting") {
    ctx.fillStyle = "#07090C";
    ctx.fillRect(0, 0, W, H);
    const cx = W / 2;
    const cy = H / 2 - 22;
    const vGrad = ctx.createLinearGradient(cx - 52, cy - 42, cx + 52, cy + 42);
    vGrad.addColorStop(0, "#38BDF8");
    vGrad.addColorStop(1, "#A855F7");
    ctx.fillStyle = vGrad;
    ctx.beginPath();
    ctx.moveTo(cx - 54, cy - 42);
    ctx.lineTo(cx, cy + 44);
    ctx.lineTo(cx + 54, cy - 42);
    ctx.lineTo(cx + 34, cy - 42);
    ctx.lineTo(cx, cy + 12);
    ctx.lineTo(cx - 34, cy - 42);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#BBCCD7";
    ctx.font = "600 17px ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.fillText("BOOTING PORTFOLIO...", cx, cy + 90);

    const bw = 280;
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    ctx.beginPath();
    ctx.roundRect(cx - bw / 2, cy + 116, bw, 6, 3);
    ctx.fill();

    const pGrad = ctx.createLinearGradient(cx - bw / 2, 0, cx + bw / 2, 0);
    pGrad.addColorStop(0, "#38BDF8");
    pGrad.addColorStop(1, "#A855F7");
    ctx.fillStyle = pGrad;
    ctx.beginPath();
    ctx.roundRect(
      cx - bw / 2,
      cy + 116,
      Math.max(12, bw * Math.min(1, state.bootProgress)),
      6,
      3
    );
    ctx.fill();
    return;
  }

  // Subtle dark ambient gradient backdrop (restrained cyan/purple)
  const gLeft = ctx.createRadialGradient(130, H - 60, 20, 130, H - 60, 420);
  gLeft.addColorStop(0, "rgba(56,189,248,0.2)");
  gLeft.addColorStop(1, "rgba(56,189,248,0)");
  ctx.fillStyle = gLeft;
  ctx.fillRect(0, 0, W, H);

  const gRight = ctx.createRadialGradient(W - 130, H - 90, 20, W - 130, H - 90, 430);
  gRight.addColorStop(0, "rgba(168,85,247,0.2)");
  gRight.addColorStop(1, "rgba(168,85,247,0)");
  ctx.fillStyle = gRight;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = "rgba(56,189,248,0.42)";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-20, 440);
  ctx.quadraticCurveTo(210, 290, 420, 560);
  ctx.stroke();

  ctx.strokeStyle = "rgba(168,85,247,0.45)";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(690, 565);
  ctx.quadraticCurveTo(885, 290, W + 20, 180);
  ctx.stroke();

  // Top Navbar
  ctx.fillStyle = "rgba(11,14,20,0.88)";
  ctx.fillRect(0, 0, W, 64);
  ctx.fillStyle = "rgba(255,255,255,0.08)";
  ctx.fillRect(0, 64, W, 1);

  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillStyle = "#38BDF8";
  ctx.font = "800 20px ui-monospace, monospace";
  ctx.fillText("</>", 46, 33);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "700 18px ui-sans-serif, system-ui, sans-serif";
  ctx.fillText("SS", 92, 33);

  ctx.textAlign = "center";
  SCREEN_NAV_TABS.forEach((tab) => {
    const active = state.activeSection === tab.id;
    ctx.fillStyle = active ? "#FFFFFF" : "#9BAAB5";
    ctx.font = active
      ? "700 16px ui-sans-serif, system-ui, sans-serif"
      : "500 16px ui-sans-serif, system-ui, sans-serif";
    ctx.fillText(tab.label, tab.x, 33);
    if (active) {
      const ul = ctx.createLinearGradient(tab.x - 24, 0, tab.x + 24, 0);
      ul.addColorStop(0, "#38BDF8");
      ul.addColorStop(1, "#A855F7");
      ctx.fillStyle = ul;
      ctx.fillRect(tab.x - 24, 51, 48, 3);
    }
  });

  ctx.strokeStyle = "rgba(168,85,247,0.62)";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(W - 154, 15, 108, 34, 17);
  ctx.stroke();
  ctx.fillStyle = "#D7E2EA";
  ctx.font = "600 14px ui-sans-serif, system-ui, sans-serif";
  ctx.fillText("GitHub ↗", W - 100, 32);

  if (state.activeSection === "home") {
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(255,255,255,0.05)";
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(W / 2 - 118, 124, 236, 36, 18);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#BBCCD7";
    ctx.font = "600 14px ui-sans-serif, system-ui, sans-serif";
    ctx.fillText(`• ${SITE_META.academicYearLabel}`, W / 2, 142);

    const nameGrad = ctx.createLinearGradient(W / 2 - 300, 0, W / 2 + 300, 0);
    nameGrad.addColorStop(0, "#FFFFFF");
    nameGrad.addColorStop(0.55, "#BAE6FD");
    nameGrad.addColorStop(1, "#C084FC");
    ctx.fillStyle = nameGrad;
    ctx.font = "900 76px ui-sans-serif, system-ui, sans-serif";
    ctx.fillText("SHRIYANSH SONI", W / 2, 232);

    ctx.fillStyle = "#E2EAF0";
    ctx.font = "600 30px ui-sans-serif, system-ui, sans-serif";
    ctx.fillText(SITE_META.role, W / 2, 290);

    ctx.fillStyle = "#9BAAB5";
    ctx.font = "400 20px ui-sans-serif, system-ui, sans-serif";
    ctx.fillText(SITE_META.tagline, W / 2, 336);

    const btnGrad = ctx.createLinearGradient(W / 2 - 184, 0, W / 2 - 12, 0);
    btnGrad.addColorStop(0, "#22D3EE");
    btnGrad.addColorStop(1, "#38BDF8");
    ctx.fillStyle = btnGrad;
    ctx.beginPath();
    ctx.roundRect(W / 2 - 186, 382, 174, 50, 25);
    ctx.fill();
    ctx.fillStyle = "#080A0E";
    ctx.font = "700 16px ui-sans-serif, system-ui, sans-serif";
    ctx.fillText("View Work →", W / 2 - 99, 408);

    ctx.strokeStyle = "rgba(168,85,247,0.68)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(W / 2 + 12, 382, 172, 50, 25);
    ctx.stroke();
    ctx.fillStyle = "#E2EAF0";
    ctx.font = "600 16px ui-sans-serif, system-ui, sans-serif";
    ctx.fillText("About Me", W / 2 + 98, 408);
  } else if (state.activeSection === "about") {
    ctx.textAlign = "left";
    ctx.fillStyle = "#38BDF8";
    ctx.font = "700 16px ui-monospace, monospace";
    ctx.fillText("01 // ABOUT", 80, 134);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "900 50px ui-sans-serif, system-ui, sans-serif";
    ctx.fillText("ABOUT ME", 80, 190);
    ctx.fillStyle = "#CBD5E1";
    ctx.font = "400 24px ui-sans-serif, system-ui, sans-serif";
    wrapText(ctx, SITE_META.aboutCopy, 80, 260, W - 160, 38);
  } else if (state.activeSection === "build") {
    ctx.textAlign = "left";
    ctx.fillStyle = "#A855F7";
    ctx.font = "700 16px ui-monospace, monospace";
    ctx.fillText("02 // FOCUS AREAS", 72, 120);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "900 44px ui-sans-serif, system-ui, sans-serif";
    ctx.fillText("WHAT I BUILD", 72, 170);

    const cardW = 304;
    const cardH = 132;
    FOCUS_AREAS.slice(0, 6).forEach((area, i) => {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const x = 72 + col * (cardW + 16);
      const y = 212 + row * (cardH + 18);
      ctx.fillStyle = "rgba(18,22,29,0.92)";
      ctx.strokeStyle = "rgba(255,255,255,0.12)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(x, y, cardW, cardH, 16);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#38BDF8";
      ctx.font = "700 14px ui-monospace, monospace";
      ctx.fillText(area.index, x + 22, y + 34);
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "700 21px ui-sans-serif, system-ui, sans-serif";
      ctx.fillText(area.title, x + 22, y + 68);
      ctx.fillStyle = "#9BAAB5";
      ctx.font = "400 13.5px ui-sans-serif, system-ui, sans-serif";
      ctx.fillText(area.description.slice(0, 40) + "...", x + 22, y + 102);
    });
  } else if (state.activeSection === "work") {
    ctx.textAlign = "left";
    ctx.fillStyle = "#38BDF8";
    ctx.font = "700 16px ui-monospace, monospace";
    ctx.fillText("03 // SELECTED WORK", 76, 126);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "900 46px ui-sans-serif, system-ui, sans-serif";
    ctx.fillText("REAL BUILDS ONLY", 76, 178);
    const proj = SELECTED_PROJECTS[0];
    ctx.fillStyle = "rgba(18,22,29,0.94)";
    ctx.strokeStyle = "rgba(56,189,248,0.35)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(76, 222, W - 152, 248, 22);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#A855F7";
    ctx.font = "700 15px ui-monospace, monospace";
    ctx.fillText(`${proj.status.toUpperCase()} · ${proj.timeline}`, 110, 268);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 36px ui-sans-serif, system-ui, sans-serif";
    ctx.fillText(proj.title, 110, 316);
    ctx.fillStyle = "#B5C1CC";
    ctx.font = "400 19px ui-sans-serif, system-ui, sans-serif";
    wrapText(ctx, proj.summary, 110, 366, W - 220, 28);
    ctx.fillStyle = "#38BDF8";
    ctx.font = "600 15px ui-monospace, monospace";
    ctx.fillText(`${proj.stack.join(" · ")}   ↗`, 110, 440);
  } else if (state.activeSection === "journey") {
    ctx.textAlign = "left";
    ctx.fillStyle = "#A855F7";
    ctx.font = "700 16px ui-monospace, monospace";
    ctx.fillText(`04 // TIMELINE ${SITE_META.journeyRange}`, 76, 120);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "900 44px ui-sans-serif, system-ui, sans-serif";
    ctx.fillText("JOURNEY", 76, 170);
    JOURNEY_MILESTONES.forEach((m, idx) => {
      const y = 212 + idx * 62;
      const cur = m.status === "current";
      ctx.fillStyle = cur ? "rgba(56,189,248,0.14)" : "rgba(255,255,255,0.03)";
      ctx.strokeStyle = cur ? "rgba(56,189,248,0.55)" : "rgba(255,255,255,0.09)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(76, y, W - 152, 50, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = cur ? "#FFFFFF" : "#D7E2EA";
      ctx.font = "700 20px ui-sans-serif, system-ui, sans-serif";
      ctx.fillText(`${m.year}   ${m.title}`, 102, y + 26);
      ctx.textAlign = "right";
      ctx.fillStyle = cur ? "#38BDF8" : "#9BAAB5";
      ctx.font = "600 14px ui-monospace, monospace";
      ctx.fillText(m.phase.toUpperCase(), W - 102, y + 26);
      ctx.textAlign = "left";
    });
  } else {
    ctx.textAlign = "left";
    ctx.fillStyle = "#38BDF8";
    ctx.font = "700 16px ui-monospace, monospace";
    ctx.fillText("05 // CONNECT", 76, 130);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "900 48px ui-sans-serif, system-ui, sans-serif";
    ctx.fillText("CONTACT", 76, 186);

    CONTACT_CHANNELS.forEach((ch, idx) => {
      const y = 236 + idx * 84;
      ctx.fillStyle = "rgba(18,22,29,0.92)";
      ctx.strokeStyle = "rgba(255,255,255,0.12)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(76, y, W - 152, 66, 16);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "700 20px ui-sans-serif, system-ui, sans-serif";
      ctx.fillText(ch.label.toUpperCase(), 106, y + 34);
      ctx.textAlign = "right";
      ctx.fillStyle = "#BBCCD7";
      ctx.font = "400 18px ui-monospace, monospace";
      ctx.fillText(ch.value, W - 106, y + 34);
      ctx.textAlign = "left";
    });
  }

  // Bottom live terminal bar
  ctx.fillStyle = "rgba(6,8,11,0.95)";
  ctx.fillRect(0, H - 52, W, 52);
  ctx.fillStyle = "rgba(255,255,255,0.08)";
  ctx.fillRect(0, H - 52, W, 1);

  ctx.textAlign = "left";
  ctx.fillStyle = "#A855F7";
  ctx.font = "700 16px ui-monospace, monospace";
  ctx.fillText("~$", 34, H - 26);

  ctx.fillStyle = state.terminalInput ? "#FFFFFF" : "#646973";
  ctx.font = "500 16px ui-monospace, monospace";
  ctx.fillText(
    state.terminalInput || "type about, work, journey, help...",
    72,
    H - 26
  );

  ctx.textAlign = "right";
  ctx.fillStyle = "rgba(56,189,248,0.85)";
  ctx.font = "500 14px ui-monospace, monospace";
  ctx.fillText(state.terminalStatus, W - 34, H - 26);
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): void {
  const words = text.split(" ");
  let line = "";
  let curY = y;
  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + " ";
    if (ctx.measureText(testLine).width > maxWidth && i > 0) {
      ctx.fillText(line.trim(), x, curY);
      line = words[i] + " ";
      curY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line.trim()) ctx.fillText(line.trim(), x, curY);
}
