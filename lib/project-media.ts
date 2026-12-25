import fs from "node:fs";
import path from "node:path";

export type ProjectMediaKind = "image" | "video";

export interface ProjectMediaItem {
  readonly id: string;
  readonly kind: ProjectMediaKind;
  readonly src: string;
  readonly caption: string;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
  readonly zoomable: boolean;
}

interface MediaSpec {
  readonly stem: string;
  readonly kind: ProjectMediaKind;
  readonly caption: string;
  readonly alt: string;
  readonly zoomable: boolean;
  readonly fallbackWidth: number;
  readonly fallbackHeight: number;
}

const IMAGE_EXTENSIONS = new Set([".webp", ".jpeg", ".jpg", ".png", ".avif"]);
const VIDEO_EXTENSIONS = new Set([".mp4", ".webm", ".mov"]);

const WEATHER_MEDIA_SPECS: readonly MediaSpec[] = [
  {
    stem: "cover",
    kind: "image",
    caption: "Complete dual laptop and hardware setup",
    alt: "Dual laptop setup alongside the two breadboards running the ESP32 Smart Weather Monitoring & Analysis System prototype",
    zoomable: false,
    fallbackWidth: 1600,
    fallbackHeight: 900,
  },
  {
    stem: "hardware-01",
    kind: "image",
    caption: "Sensor integration",
    alt: "Close-up of the MQ-135, BMP180, rain sensor module, and DHT11 integrated on the breadboard beside the ESP32",
    zoomable: false,
    fallbackWidth: 1600,
    fallbackHeight: 900,
  },
  {
    stem: "hardware-02",
    kind: "image",
    caption: "ESP32 circuit connections",
    alt: "Top-down view of the ESP32 microcontroller and jumper wire connections across the four weather sensors",
    zoomable: false,
    fallbackWidth: 1600,
    fallbackHeight: 900,
  },
  {
    stem: "dashboard",
    kind: "image",
    caption: "Complete monitoring dashboard",
    alt: "Weather Monitor web dashboard showing live temperature, humidity, pressure, altitude, chart, sensor status, and recent timestamped samples",
    zoomable: true,
    fallbackWidth: 878,
    fallbackHeight: 1600,
  },
  {
    stem: "analytics",
    kind: "image",
    caption: "Temperature and pressure graph",
    alt: "Dual-axis chart plotting the last 30 DHT11 temperature and BMP180 pressure readings",
    zoomable: true,
    fallbackWidth: 787,
    fallbackHeight: 441,
  },
  {
    stem: "serial-monitor",
    kind: "image",
    caption: "Serial monitor output",
    alt: "Arduino Serial Monitor displaying DHT11, BMP180, rain sensor, and MQ-135 readings with HTTP upload status 201",
    zoomable: true,
    fallbackWidth: 457,
    fallbackHeight: 286,
  },
  {
    stem: "demo",
    kind: "video",
    caption: "Working demonstration",
    alt: "Working video demonstration of the Smart Weather Monitoring & Analysis System",
    zoomable: false,
    fallbackWidth: 1280,
    fallbackHeight: 720,
  },
] as const;

function readImageDimensions(
  filePath: string,
  ext: string
): { width: number; height: number } | null {
  try {
    const buf = fs.readFileSync(filePath);
    if (ext === ".png" && buf.length >= 24) {
      return {
        width: buf.readUInt32BE(16),
        height: buf.readUInt32BE(20),
      };
    }
    if ((ext === ".jpg" || ext === ".jpeg") && buf.length >= 4) {
      let i = 2;
      while (i + 9 < buf.length) {
        if (buf[i] !== 0xff) {
          i++;
          continue;
        }
        const marker = buf[i + 1];
        if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
          return {
            height: buf.readUInt16BE(i + 5),
            width: buf.readUInt16BE(i + 7),
          };
        }
        if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
          i += 2;
          continue;
        }
        const segLen = buf.readUInt16BE(i + 2);
        if (segLen < 2) break;
        i += 2 + segLen;
      }
    }
    if (ext === ".webp" && buf.length >= 30) {
      const riff = buf.toString("ascii", 0, 4);
      const webp = buf.toString("ascii", 8, 12);
      if (riff === "RIFF" && webp === "WEBP") {
        const chunk = buf.toString("ascii", 12, 16);
        if (chunk === "VP8X") {
          return {
            width: 1 + buf.readUIntLE(24, 3),
            height: 1 + buf.readUIntLE(27, 3),
          };
        }
        if (chunk === "VP8L" && buf.length >= 25) {
          const b0 = buf[21];
          const b1 = buf[22];
          const b2 = buf[23];
          const b3 = buf[24];
          return {
            width: 1 + (((b1 & 0x3f) << 8) | b0),
            height: 1 + (((b3 & 0x0f) << 10) | (b2 << 2) | ((b1 & 0xc0) >> 6)),
          };
        }
        if (chunk === "VP8 " && buf.length >= 30) {
          return {
            width: buf.readUInt16LE(26) & 0x3fff,
            height: buf.readUInt16LE(28) & 0x3fff,
          };
        }
      }
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Automatically inspects public/projects/weather-monitoring/ on the server,
 * matching expected asset stems regardless of actual file extension and
 * gracefully skipping unavailable files (such as an optional demo video).
 */
export function getWeatherMonitoringMedia(): readonly ProjectMediaItem[] {
  const relDir = "projects/weather-monitoring";
  const absDir = path.join(process.cwd(), "public", relDir);

  let entries: string[];
  try {
    entries = fs.readdirSync(absDir);
  } catch {
    return [];
  }

  const byStem = new Map<string, { file: string; ext: string }>();
  for (const entry of entries) {
    const ext = path.extname(entry).toLowerCase();
    const stem = path.basename(entry, path.extname(entry)).toLowerCase();
    if (!IMAGE_EXTENSIONS.has(ext) && !VIDEO_EXTENSIONS.has(ext)) continue;
    // Prefer webp if multiple formats exist for the same stem
    const existing = byStem.get(stem);
    if (!existing || (ext === ".webp" && existing.ext !== ".webp")) {
      byStem.set(stem, { file: entry, ext });
    }
  }

  const items: ProjectMediaItem[] = [];
  for (const spec of WEATHER_MEDIA_SPECS) {
    const match = byStem.get(spec.stem);
    if (!match) continue;
    const isVideo = VIDEO_EXTENSIONS.has(match.ext);
    if (spec.kind === "video" && !isVideo) continue;
    if (spec.kind === "image" && isVideo) continue;

    const dims =
      spec.kind === "image"
        ? readImageDimensions(path.join(absDir, match.file), match.ext)
        : null;

    items.push({
      id: spec.stem,
      kind: spec.kind,
      src: `/${relDir}/${match.file}`,
      caption: spec.caption,
      alt: spec.alt,
      width: dims?.width ?? spec.fallbackWidth,
      height: dims?.height ?? spec.fallbackHeight,
      zoomable: spec.zoomable,
    });
  }

  return items;
}
