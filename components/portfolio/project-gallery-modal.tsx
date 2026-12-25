"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Play,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import Image from "next/image";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type JSX,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { createPortal } from "react-dom";
import type { ProjectMediaItem } from "@/lib/project-media";

interface ProjectGalleryModalProps {
  readonly items: readonly ProjectMediaItem[];
  readonly isOpen: boolean;
  readonly initialIndex: number;
  readonly projectTitle: string;
  readonly onClose: () => void;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"]), video[controls]';

const subscribeNoop = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

const ZOOM_MIN = 1;
const ZOOM_MAX = 2.5;
const ZOOM_STEP = 0.5;
const SWIPE_THRESHOLD_PX = 48;

/**
 * Fullscreen accessible project gallery with smooth animations, keyboard
 * navigation, focus trap, scroll lock, mobile swipe gestures, screenshot zoom,
 * thumbnail strip, and automatic video pause on slide change or close.
 */
export function ProjectGalleryModal({
  items,
  isOpen,
  initialIndex,
  projectTitle,
  onClose,
}: ProjectGalleryModalProps): JSX.Element | null {
  const isClient = useSyncExternalStore(
    subscribeNoop,
    getClientSnapshot,
    getServerSnapshot
  );
  const shouldReduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [zoom, setZoom] = useState(1);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const count = items.length;
  const current = items[activeIndex] ?? items[0];

  const pauseVideo = useCallback(() => {
    const v = videoRef.current;
    if (v && !v.paused) {
      v.pause();
    }
  }, []);

  const goTo = useCallback(
    (nextIdx: number) => {
      if (count === 0) return;
      pauseVideo();
      setZoom(1);
      setActiveIndex(((nextIdx % count) + count) % count);
    },
    [count, pauseVideo]
  );

  const goPrev = useCallback(() => goTo(activeIndex - 1), [activeIndex, goTo]);
  const goNext = useCallback(() => goTo(activeIndex + 1), [activeIndex, goTo]);

  const handleClose = useCallback(() => {
    pauseVideo();
    setZoom(1);
    onClose();
  }, [onClose, pauseVideo]);

  // Sync opening slide index & restore focus after close
  useEffect(() => {
    if (!isOpen) return;
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const clamped = Math.max(0, Math.min(items.length - 1, initialIndex));
    const resetId = window.setTimeout(() => {
      setActiveIndex(clamped);
      setZoom(1);
      closeBtnRef.current?.focus();
    }, 0);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      window.clearTimeout(resetId);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus();
    };
  }, [initialIndex, isOpen, items.length]);

  // Scroll active thumbnail into view gently
  useEffect(() => {
    if (!isOpen) return;
    const btn = thumbRefs.current[activeIndex];
    btn?.scrollIntoView({
      behavior: shouldReduceMotion ? "auto" : "smooth",
      block: "nearest",
      inline: "center",
    });
  }, [activeIndex, isOpen, shouldReduceMotion]);

  // Keyboard navigation + Escape + accessible Tab focus trap
  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        handleClose();
        return;
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goPrev();
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        goNext();
        return;
      }
      if (event.key === "+" || event.key === "=") {
        if (current?.zoomable) {
          event.preventDefault();
          setZoom((z) => Math.min(ZOOM_MAX, z + ZOOM_STEP));
        }
        return;
      }
      if (event.key === "-") {
        if (current?.zoomable) {
          event.preventDefault();
          setZoom((z) => Math.max(ZOOM_MIN, z - ZOOM_STEP));
        }
        return;
      }
      if (event.key === "Tab" && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [current?.zoomable, goNext, goPrev, handleClose, isOpen]);

  // Mobile swipe navigation (paused while zoomed so user can scroll screenshot)
  const onStagePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (zoom > 1 || e.pointerType === "mouse") return;
    swipeStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const onStagePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const start = swipeStartRef.current;
    swipeStartRef.current = null;
    if (!start || zoom > 1 || e.pointerType === "mouse") return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) >= SWIPE_THRESHOLD_PX && Math.abs(dx) > Math.abs(dy) * 1.25) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  if (!isClient || count === 0) return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && current && (
        <motion.div
          key="project-gallery-overlay"
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={`${projectTitle} image gallery`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: shouldReduceMotion ? 0.01 : 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-[100] flex flex-col bg-[#050608]/95 text-[#D7E2EA] backdrop-blur-md"
        >
          {/* Top bar */}
          <div className="flex shrink-0 items-center justify-between gap-4 border-b border-[#D7E2EA]/12 px-4 py-3 sm:px-6 sm:py-4">
            <div className="min-w-0">
              <p className="truncate text-[11px] font-medium uppercase tracking-[0.22em] text-[#BBCCD7]/70">
                {projectTitle}
              </p>
              <p
                aria-live="polite"
                className="mt-0.5 truncate text-xs text-[#D7E2EA]/85 sm:text-sm"
              >
                <span className="font-semibold tabular-nums text-[#D7E2EA]">
                  {activeIndex + 1} / {count}
                </span>
                <span className="mx-2 text-[#D7E2EA]/35">·</span>
                <span>{current.caption}</span>
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {current.kind === "image" && current.zoomable && (
                <div className="hidden items-center gap-1 rounded-full border border-[#D7E2EA]/20 bg-[#0C0C0C]/90 px-1.5 py-1 sm:flex">
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.max(ZOOM_MIN, z - ZOOM_STEP))}
                    disabled={zoom <= ZOOM_MIN}
                    aria-label="Zoom out screenshot"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#D7E2EA] transition-colors hover:bg-[#D7E2EA]/12 disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7E2EA]"
                  >
                    <ZoomOut className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <span className="min-w-[3rem] text-center text-[11px] font-medium tabular-nums text-[#BBCCD7]">
                    {Math.round(zoom * 100)}%
                  </span>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.min(ZOOM_MAX, z + ZOOM_STEP))}
                    disabled={zoom >= ZOOM_MAX}
                    aria-label="Zoom in screenshot"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#D7E2EA] transition-colors hover:bg-[#D7E2EA]/12 disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7E2EA]"
                  >
                    <ZoomIn className="h-4 w-4" aria-hidden="true" />
                  </button>
                  {zoom > 1 && (
                    <button
                      type="button"
                      onClick={() => setZoom(1)}
                      aria-label="Reset zoom"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#D7E2EA] transition-colors hover:bg-[#D7E2EA]/12 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7E2EA]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              )}

              <button
                ref={closeBtnRef}
                type="button"
                onClick={handleClose}
                aria-label="Close gallery"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#D7E2EA]/25 bg-[#0C0C0C]/90 text-[#D7E2EA] transition-colors hover:border-[#D7E2EA] hover:bg-[#D7E2EA] hover:text-[#0C0C0C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7E2EA]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Main stage */}
          <div
            className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden px-3 py-4 sm:px-14"
            onPointerDown={onStagePointerDown}
            onPointerUp={onStagePointerUp}
            onClick={(e) => {
              if (e.target === e.currentTarget) handleClose();
            }}
          >
            {count > 1 && (
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous slide"
                className="absolute left-2 top-1/2 z-20 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#D7E2EA]/25 bg-[#0C0C0C]/85 text-[#D7E2EA] backdrop-blur transition-colors hover:border-[#D7E2EA] hover:bg-[#D7E2EA] hover:text-[#0C0C0C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7E2EA] sm:left-4 sm:h-11 sm:w-11"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
            )}

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={current.id}
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.985 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.985 }}
                transition={{ duration: shouldReduceMotion ? 0.01 : 0.22, ease: [0.16, 1, 0.3, 1] }}
                className={`flex h-full w-full items-center justify-center ${
                  zoom > 1 ? "overflow-auto items-start" : "overflow-hidden"
                }`}
                onClick={(e) => {
                  if (e.target === e.currentTarget) handleClose();
                }}
              >
                {current.kind === "video" ? (
                  <video
                    ref={videoRef}
                    src={current.src}
                    controls
                    playsInline
                    preload="metadata"
                    aria-label={current.alt}
                    className="max-h-full max-w-full rounded-2xl border border-[#D7E2EA]/16 bg-black object-contain"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      if (!current.zoomable) return;
                      setZoom((z) => (z > 1 ? 1 : 1.75));
                    }}
                    disabled={!current.zoomable}
                    aria-label={
                      current.zoomable
                        ? zoom > 1
                          ? "Reset screenshot zoom"
                          : "Zoom screenshot"
                        : current.caption
                    }
                    className={`flex min-h-0 min-w-0 items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7E2EA] disabled:cursor-default ${
                      current.zoomable
                        ? zoom > 1
                          ? "cursor-zoom-out"
                          : "cursor-zoom-in"
                        : ""
                    } ${zoom > 1 ? "min-h-full min-w-full p-2" : "h-full w-full"}`}
                  >
                    <Image
                      src={current.src}
                      alt={current.alt}
                      width={current.width}
                      height={current.height}
                      sizes={zoom > 1 ? "180vw" : "(max-width: 1024px) 96vw, 88vw"}
                      loading={activeIndex === initialIndex ? "eager" : "lazy"}
                      style={
                        zoom > 1
                          ? { width: `${Math.round(zoom * 100)}%`, maxWidth: "none", height: "auto" }
                          : undefined
                      }
                      className={`rounded-2xl border border-[#D7E2EA]/14 bg-[#0C0C0C] ${
                        zoom > 1
                          ? "h-auto"
                          : "max-h-full max-w-full h-auto w-auto object-contain"
                      }`}
                    />
                  </button>
                )}
              </motion.div>
            </AnimatePresence>

            {count > 1 && (
              <button
                type="button"
                onClick={goNext}
                aria-label="Next slide"
                className="absolute right-2 top-1/2 z-20 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#D7E2EA]/25 bg-[#0C0C0C]/85 text-[#D7E2EA] backdrop-blur transition-colors hover:border-[#D7E2EA] hover:bg-[#D7E2EA] hover:text-[#0C0C0C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7E2EA] sm:right-4 sm:h-11 sm:w-11"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Mobile zoom button bar for zoomable screenshots */}
          {current.kind === "image" && current.zoomable && (
            <div className="flex shrink-0 items-center justify-center gap-2 pb-2 sm:hidden">
              <button
                type="button"
                onClick={() => setZoom((z) => (z > 1 ? 1 : 1.75))}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D7E2EA]/25 bg-[#0C0C0C]/90 px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#D7E2EA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7E2EA]"
              >
                {zoom > 1 ? (
                  <>
                    <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
                    Reset zoom
                  </>
                ) : (
                  <>
                    <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                    Zoom {Math.round(zoom * 100)}%
                  </>
                )}
              </button>
            </div>
          )}

          {/* Thumbnail navigation */}
          {count > 1 && (
            <div className="shrink-0 border-t border-[#D7E2EA]/12 bg-[#0C0C0C]/80 px-3 py-3 sm:px-6">
              <div className="mx-auto flex max-w-4xl items-center justify-start gap-2.5 overflow-x-auto pb-1 sm:justify-center">
                {items.map((item, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={item.id}
                      ref={(el) => {
                        thumbRefs.current[idx] = el;
                      }}
                      type="button"
                      onClick={() => goTo(idx)}
                      aria-label={`View slide ${idx + 1}: ${item.caption}`}
                      aria-current={isActive ? "true" : undefined}
                      className={`relative h-14 w-20 shrink-0 overflow-hidden rounded-xl border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D7E2EA] sm:h-16 sm:w-24 ${
                        isActive
                          ? "border-[#D7E2EA] opacity-100 ring-1 ring-[#D7E2EA]/50"
                          : "border-[#D7E2EA]/16 opacity-55 hover:opacity-90"
                      }`}
                    >
                      {item.kind === "video" ? (
                        <span className="flex h-full w-full items-center justify-center bg-[#121417] text-[#D7E2EA]">
                          <Play className="h-5 w-5" aria-hidden="true" />
                        </span>
                      ) : (
                        <Image
                          src={item.src}
                          alt=""
                          width={item.width}
                          height={item.height}
                          sizes="96px"
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
