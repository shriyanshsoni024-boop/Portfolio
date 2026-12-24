"use client";

import { useState, type ImgHTMLAttributes, type JSX } from "react";

interface SmartImageProps
  extends Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "alt"> {
  readonly src: string;
  readonly fallbackSrc: string;
  readonly alt: string;
  readonly priority?: boolean;
}

/**
 * Responsive image component with automatic fallback switching when a remote URL fails.
 * Uses native lazy loading for off-screen assets and keeps layout geometry stable.
 */
export function SmartImage({
  src,
  fallbackSrc,
  alt,
  priority = false,
  className = "",
  onError,
  onLoad,
  ...rest
}: SmartImageProps): JSX.Element {
  const [currentSrc, setCurrentSrc] = useState(src);
  const [hasFailedAll, setHasFailedAll] = useState(false);

  if (hasFailedAll) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center bg-gradient-to-br from-[#1C2026] via-[#121418] to-[#0C0C0C] text-[#646973] ${className}`}
      >
        <span className="sr-only">{alt}</span>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={currentSrc}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      decoding={priority ? "sync" : "async"}
      onError={(event) => {
        if (currentSrc !== fallbackSrc && fallbackSrc) {
          setCurrentSrc(fallbackSrc);
        } else {
          setHasFailedAll(true);
        }
        onError?.(event);
      }}
      onLoad={onLoad}
      className={className}
      {...rest}
    />
  );
}
