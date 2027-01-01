"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * Small square logo badge shown next to the venue name.
 * Renders nothing when the venue has no logo (or the logo fails to load).
 */
export function VenueLogo({
  src,
  venueName,
  size = 64,
  className,
}: {
  src?: string | null;
  venueName: string;
  size?: number;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const url = typeof src === "string" ? src.trim() : "";
  if (!url || failed) return null;

  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border/60 bg-neutral-500/90 shadow-sm",
        className
      )}
      style={{ width: size, height: size }}
    >
      <Image
        src={url}
        alt={`${venueName} logo`}
        width={size}
        height={size}
        loading="lazy"
        sizes={`${size}px`}
        className="h-full w-full object-contain p-1"
        onError={() => setFailed(true)}
      />
    </span>
  );
}
