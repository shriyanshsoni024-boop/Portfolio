"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type JSX,
} from "react";

export type RevealVariant = "fade-up" | "heading" | "divider" | "scale";

interface ScrollRevealProps {
  readonly children: ReactNode;
  readonly className?: string;
  readonly delay?: number;
  readonly duration?: number;
  readonly variant?: RevealVariant;
  readonly threshold?: number;
  readonly rootMargin?: string;
}

const StaggerContext = createContext<{
  isTriggered: boolean;
  baseDelay: number;
  step: number;
} | null>(null);

/**
 * Progressive vertical timeline spine component that animates from scaleY(0) to scaleY(1)
 * when its parent ScrollRevealGroup triggers.
 */
export function TimelineSpine({
  className = "",
}: {
  readonly className?: string;
}): JSX.Element {
  const context = useContext(StaggerContext);
  const isRevealed = context ? context.isTriggered : true;

  return (
    <div
      aria-hidden="true"
      className={`absolute left-0 top-2 bottom-4 w-px bg-[#242424] origin-top will-change-transform transition-transform duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none motion-reduce:scale-y-100 ${
        isRevealed ? "scale-y-100" : "scale-y-0"
      } ${className}`}
    />
  );
}

let cachedReducedMotion = false;
let isMqInitialized = false;
const mqListeners = new Set<(val: boolean) => void>();

function getPrefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  if (!isMqInitialized) {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    cachedReducedMotion = mq.matches;
    mq.addEventListener("change", (e) => {
      cachedReducedMotion = e.matches;
      mqListeners.forEach((fn) => fn(e.matches));
    });
    isMqInitialized = true;
  }
  return cachedReducedMotion;
}

/**
 * Hook to safely detect prefers-reduced-motion with a single shared listener
 */
function usePrefersReducedMotion(): boolean {
  const [reducedMotion, setReducedMotion] = useState(getPrefersReducedMotion);

  useEffect(() => {
    setReducedMotion(getPrefersReducedMotion());
    mqListeners.add(setReducedMotion);
    return () => {
      mqListeners.delete(setReducedMotion);
    };
  }, []);

  return reducedMotion;
}

/**
 * Lightweight, accessible scroll reveal component using native IntersectionObserver.
 * Operates strictly with GPU-accelerated transform & opacity.
 * Unobserves immediately after triggering to eliminate runtime overhead.
 * Automatically respects prefers-reduced-motion.
 */
export function ScrollReveal({
  children,
  className = "",
  delay = 0,
  variant = "fade-up",
  threshold = 0.1,
  rootMargin = "0px 0px -40px 0px",
}: ScrollRevealProps): JSX.Element {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (typeof window === "undefined" || !("IntersectionObserver" in window)) {
      setIsVisible(true);
      return;
    }

    if (reducedMotion) {
      setIsVisible(true);
      return;
    }

    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(element);
        }
      },
      {
        threshold,
        rootMargin,
      }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [reducedMotion, threshold, rootMargin]);

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  // Variant class mapping
  if (variant === "divider") {
    return (
      <div
        ref={ref}
        style={{ transitionDelay: `${delay}ms` }}
        className={`w-full origin-left will-change-transform transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none motion-reduce:scale-x-100 ${
          isVisible ? "scale-x-100 opacity-100" : "scale-x-0 opacity-40"
        } ${className}`}
      >
        {children}
      </div>
    );
  }

  if (variant === "heading") {
    return (
      <div ref={ref} className={`overflow-hidden ${className}`}>
        <div
          style={{ transitionDelay: `${delay}ms` }}
          className={`will-change-transform transition-all duration-[750ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none motion-reduce:translate-y-0 motion-reduce:opacity-100 ${
            isVisible
              ? "translate-y-0 opacity-100"
              : "translate-y-7 opacity-0 sm:translate-y-9"
          }`}
        >
          {children}
        </div>
      </div>
    );
  }

  if (variant === "scale") {
    return (
      <div
        ref={ref}
        style={{ transitionDelay: `${delay}ms` }}
        className={`will-change-transform transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none motion-reduce:scale-100 motion-reduce:opacity-100 ${
          isVisible ? "scale-100 opacity-100" : "scale-[0.98] opacity-0"
        } ${className}`}
      >
        {children}
      </div>
    );
  }

  // Default: "fade-up"
  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`will-change-transform transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none motion-reduce:translate-y-0 motion-reduce:opacity-100 ${
        isVisible
          ? "translate-y-0 opacity-100"
          : "translate-y-6 opacity-0 sm:translate-y-7"
      } ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Group wrapper that triggers sequential staggering only when the parent enters the viewport.
 */
export function ScrollRevealGroup({
  children,
  className = "",
  baseDelay = 0,
  step = 75,
  threshold = 0.1,
  rootMargin = "0px 0px -40px 0px",
}: {
  readonly children: ReactNode;
  readonly className?: string;
  readonly baseDelay?: number;
  readonly step?: number;
  readonly threshold?: number;
  readonly rootMargin?: string;
}): JSX.Element {
  const ref = useRef<HTMLDivElement>(null);
  const [isTriggered, setIsTriggered] = useState(false);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (typeof window === "undefined" || !("IntersectionObserver" in window)) {
      setIsTriggered(true);
      return;
    }

    if (reducedMotion) {
      setIsTriggered(true);
      return;
    }

    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsTriggered(true);
          observer.unobserve(element);
        }
      },
      {
        threshold,
        rootMargin,
      }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, [reducedMotion, threshold, rootMargin]);

  return (
    <StaggerContext.Provider value={{ isTriggered, baseDelay, step }}>
      <div ref={ref} className={className}>
        {children}
      </div>
    </StaggerContext.Provider>
  );
}

/**
 * Child item inside a ScrollRevealGroup that automatically calculates its staggered delay.
 */
export function ScrollRevealGroupItem({
  children,
  index,
  className = "",
  variant = "fade-up",
}: {
  readonly children: ReactNode;
  readonly index: number;
  readonly className?: string;
  readonly variant?: "fade-up" | "scale";
}): JSX.Element {
  const context = useContext(StaggerContext);
  const reducedMotion = usePrefersReducedMotion();

  if (reducedMotion || !context) {
    return <div className={className}>{children}</div>;
  }

  const calculatedDelay = context.baseDelay + index * context.step;
  const isRevealed = context.isTriggered;

  if (variant === "scale") {
    return (
      <div
        style={{ transitionDelay: `${calculatedDelay}ms` }}
        className={`will-change-transform transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none motion-reduce:scale-100 motion-reduce:opacity-100 ${
          isRevealed ? "scale-100 opacity-100" : "scale-[0.98] opacity-0"
        } ${className}`}
      >
        {children}
      </div>
    );
  }

  return (
    <div
      style={{ transitionDelay: `${calculatedDelay}ms` }}
      className={`will-change-transform transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none motion-reduce:translate-y-0 motion-reduce:opacity-100 ${
        isRevealed
          ? "translate-y-0 opacity-100"
          : "translate-y-6 opacity-0 sm:translate-y-7"
      } ${className}`}
    >
      {children}
    </div>
  );
}
