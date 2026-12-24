"use client";

import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Code2,
  Server,
  Terminal,
} from "lucide-react";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type JSX,
  type PointerEvent,
} from "react";

const LAPTOP_NATURAL_WIDTH = 1536;
const LAPTOP_NATURAL_HEIGHT = 1024;
const SCREEN_W = 960;
const SCREEN_H = 580;

/**
 * Exact projective homography mapping a 960×580 HTML screen onto the HP Victus
 * inner bezel corners: TL(117,36), TR(1038,67), BR(1096,608), BL(157,641).
 */
const SCREEN_MATRIX3D =
  "matrix3d(1.0855465969, 0.0404356907, 0, 0.0001215526, 0.061825523, 1.0139522618, 0, -0.0000454777, 0, 0, 1, 0, 117, 36, 0, 1)";

const useIsoLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * Realistic centered HP Victus gaming laptop hero visual with a crisp,
 * perspective-locked dark developer portfolio & code interface on its display.
 * Preserves the full transparent chassis, backlit keyboard, and lighting while
 * applying restrained hover drift only on fine-pointer non-reduced-motion devices.
 */
export function HeroLaptopVisual(): JSX.Element {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const [scale, setScale] = useState(0.45);
  const [canHover, setCanHover] = useState(false);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const rawRotateY = useMotionValue(0);

  const x = useSpring(rawX, { stiffness: 140, damping: 22, mass: 0.7 });
  const y = useSpring(rawY, { stiffness: 140, damping: 22, mass: 0.7 });
  const rotateY = useSpring(rawRotateY, { stiffness: 140, damping: 24, mass: 0.7 });

  useIsoLayoutEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;

    const updateScale = () => {
      const width = el.getBoundingClientRect().width;
      if (width > 0) setScale(width / LAPTOP_NATURAL_WIDTH);
    };

    updateScale();
    const ro = new ResizeObserver(updateScale);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setCanHover(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!canHover || shouldReduceMotion || !wrapperRef.current) return;
    const rect = wrapperRef.current.getBoundingClientRect();
    const normX = Math.max(
      -1,
      Math.min(1, (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2))
    );
    const normY = Math.max(
      -1,
      Math.min(1, (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2))
    );
    rawX.set(normX * 10);
    rawY.set(normY * 6);
    rawRotateY.set(normX * 2.5);
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
    rawRotateY.set(0);
  };

  return (
    <motion.div
      ref={wrapperRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      initial={
        shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 26, scale: 0.97 }
      }
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.85, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
      style={{ aspectRatio: "1536 / 1024", perspective: 1200 }}
      className="relative mx-auto w-full max-w-[340px] select-none sm:max-w-[520px] md:max-w-[620px] lg:max-w-[680px] xl:max-w-[740px]"
    >
      {/* Subtle ambient gaming backlight behind the laptop chassis */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-6 bottom-2 top-8 rounded-full bg-[radial-gradient(ellipse_at_45%_68%,rgba(168,85,247,0.16)_0%,rgba(56,189,248,0.12)_38%,rgba(12,12,12,0)_72%)] blur-2xl"
      />

      {/* Soft grounded floor shadow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[-2%] left-[12%] right-[6%] h-[8%] rounded-[50%] bg-black/75 blur-xl"
      />

      <motion.div
        style={
          canHover && !shouldReduceMotion
            ? { x, y, rotateY, transformStyle: "preserve-3d" }
            : undefined
        }
        className="relative h-full w-full will-change-transform"
      >
        {/* Fixed 1536×1024 coordinate stage scaled uniformly to match container */}
        <div
          style={{
            width: LAPTOP_NATURAL_WIDTH,
            height: LAPTOP_NATURAL_HEIGHT,
            transform: `scale(${scale})`,
            transformOrigin: "0 0",
          }}
          className="relative pointer-events-none"
        >
          {/* Base transparent HP Victus hardware photograph (screen blanked cleanly) */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/hp-victus-hero.png"
            alt="HP Victus gaming laptop displaying Shriyansh Soni's dark developer portfolio and code editor"
            width={LAPTOP_NATURAL_WIDTH}
            height={LAPTOP_NATURAL_HEIGHT}
            loading="eager"
            decoding="sync"
            className="block h-full w-full object-contain drop-shadow-[0_24px_50px_rgba(0,0,0,0.65)]"
          />

          {/* Perspective-locked live dark developer portfolio display */}
          <div
            aria-hidden="true"
            style={{
              width: SCREEN_W,
              height: SCREEN_H,
              transform: SCREEN_MATRIX3D,
              transformOrigin: "0 0",
            }}
            className="absolute left-0 top-0 overflow-hidden bg-[#0D1014] text-[#D7E2EA]"
          >
            {/* Subtle luminous wave behind code window harmonizing with RGB keyboard */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(ellipse 68% 48% at 72% 72%, rgba(56, 189, 248, 0.24) 0%, rgba(168, 85, 247, 0.18) 42%, rgba(13, 16, 20, 0) 76%), radial-gradient(ellipse 50% 45% at 15% 15%, rgba(187, 204, 215, 0.08) 0%, transparent 70%)",
              }}
            />

            {/* Screen diagonal glass sheen */}
            <div
              className="pointer-events-none absolute inset-0 z-30 opacity-[0.07]"
              style={{
                background:
                  "linear-gradient(125deg, rgba(255,255,255,0.45) 0%, rgba(255,255,255,0) 38%, rgba(255,255,255,0) 100%)",
              }}
            />

            {/* Screen Content Layout */}
            <div className="relative z-10 flex h-full w-full flex-col justify-between px-12 pb-9 pt-8">
              {/* Mini Navbar */}
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
                <div className="flex items-center gap-3">
                  <Code2 className="h-6 w-6 text-[#38BDF8]" strokeWidth={2.2} />
                  <div className="leading-tight">
                    <p className="text-[15px] font-bold tracking-tight text-white">
                      Shriyansh
                    </p>
                    <p className="text-[10px] text-[#8B95A0]">
                      B.Tech Developer
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-6 text-[12px] font-medium text-[#9BAAB5]">
                  <span className="border-b-2 border-[#38BDF8] pb-1 text-white">
                    Home
                  </span>
                  <span>About</span>
                  <span>Build</span>
                  <span>Work</span>
                  <span>Journey</span>
                </div>

                <div className="inline-flex items-center gap-1.5 rounded-full border border-[#38BDF8]/50 px-3.5 py-1.5 text-[11px] font-medium text-[#D7E2EA]">
                  <span>Contact</span>
                  <ArrowUpRight className="h-3 w-3 text-[#38BDF8]" />
                </div>
              </div>

              {/* Hero Split Inside Screen */}
              <div className="grid grid-cols-12 items-center gap-8 py-4">
                {/* Left Copy */}
                <div className="col-span-6 space-y-3.5">
                  <p className="text-[15px] font-semibold tracking-wide text-[#38BDF8]">
                    Hi, I&apos;m Shriyansh
                  </p>
                  <p className="text-[46px] font-black leading-[0.94] tracking-[-0.03em] text-white">
                    B.Tech Student
                    <br />
                    <span className="text-[#BBCCD7]">&amp; Developer</span>
                  </p>
                  <p className="max-w-[360px] text-[14px] font-light leading-relaxed text-[#A3B1BD]">
                    I build. I learn. I experiment. Focused on web apps,
                    systems, backend APIs, and real engineering projects.
                  </p>

                  <div className="flex items-center gap-3 pt-2">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#38BDF8] px-4 py-2 text-[12px] font-bold text-[#0C0C0C]">
                      <span>Explore Work</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                    <span className="rounded-lg border border-white/25 bg-white/[0.04] px-4 py-2 text-[12px] font-medium text-[#D7E2EA]">
                      GitHub
                    </span>
                  </div>
                </div>

                {/* Right Code Window */}
                <div className="col-span-6">
                  <div className="overflow-hidden rounded-2xl border border-white/15 bg-[#12161C]/90 shadow-[0_18px_48px_rgba(0,0,0,0.55)] backdrop-blur-md">
                    <div className="flex items-center justify-between border-b border-white/10 bg-[#181D24]/90 px-4 py-2.5">
                      <div className="flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F56]" />
                        <span className="h-2.5 w-2.5 rounded-full bg-[#FFBD2E]" />
                        <span className="h-2.5 w-2.5 rounded-full bg-[#27C93F]" />
                      </div>
                      <span className="font-mono text-[11px] text-[#9BAAB5]">
                        app/page.tsx
                      </span>
                      <span className="w-8" />
                    </div>

                    <div className="grid grid-cols-[28px_1fr] gap-2 px-4 py-5 font-mono text-[12.5px] leading-[1.72]">
                      <div className="select-none text-right text-[#4B5563]">
                        <div>1</div>
                        <div>2</div>
                        <div>3</div>
                        <div>4</div>
                        <div>5</div>
                        <div>6</div>
                        <div>7</div>
                        <div>8</div>
                        <div>9</div>
                      </div>
                      <div className="text-[#D7E2EA]">
                        <div>
                          <span className="text-[#C084FC]">import</span>{" "}
                          <span className="text-[#38BDF8]">React</span>{" "}
                          <span className="text-[#C084FC]">from</span>{" "}
                          <span className="text-[#A3E635]">&apos;react&apos;</span>;
                        </div>
                        <div className="opacity-0">.</div>
                        <div>
                          <span className="text-[#C084FC]">export default function</span>{" "}
                          <span className="text-[#FDE047]">Home</span>() &#123;
                        </div>
                        <div className="pl-4">
                          <span className="text-[#C084FC]">return</span> (
                        </div>
                        <div className="pl-8">
                          &lt;<span className="text-[#38BDF8]">main</span>{" "}
                          <span className="text-[#FDE047]">className</span>=
                          <span className="text-[#A3E635]">&quot;bg-[#0C0C0C]&quot;</span>&gt;
                        </div>
                        <div className="pl-12">
                          &lt;<span className="text-[#38BDF8]">h1</span>&gt;
                          <span className="text-white">Shriyansh Soni</span>
                          &lt;/<span className="text-[#38BDF8]">h1</span>&gt;
                        </div>
                        <div className="pl-8">
                          &lt;/<span className="text-[#38BDF8]">main</span>&gt;
                        </div>
                        <div className="pl-4">);</div>
                        <div>&#125;</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom 3 Focus Area Cards Inside Screen */}
              <div className="grid grid-cols-3 gap-4">
                <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-[#141920]/85 px-4 py-3.5">
                  <Code2 className="mt-0.5 h-5 w-5 shrink-0 text-[#38BDF8]" />
                  <div>
                    <p className="text-[13px] font-bold text-white">Web Dev</p>
                    <p className="text-[10.5px] leading-snug text-[#8B95A0]">
                      Responsive interfaces &amp; modern React
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-[#141920]/85 px-4 py-3.5">
                  <Terminal className="mt-0.5 h-5 w-5 shrink-0 text-[#A855F7]" />
                  <div>
                    <p className="text-[13px] font-bold text-white">
                      Linux / Systems
                    </p>
                    <p className="text-[10.5px] leading-snug text-[#8B95A0]">
                      Terminal tools &amp; OS fundamentals
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-[#141920]/85 px-4 py-3.5">
                  <Server className="mt-0.5 h-5 w-5 shrink-0 text-[#38BDF8]" />
                  <div>
                    <p className="text-[13px] font-bold text-white">
                      APIs &amp; Backend
                    </p>
                    <p className="text-[10.5px] leading-snug text-[#8B95A0]">
                      Connecting data &amp; web services
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
