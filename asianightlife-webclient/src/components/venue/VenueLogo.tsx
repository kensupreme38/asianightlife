"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

/** Venue logo badge. Renders nothing when the venue has no logo or it fails to load. */
export function VenueLogo({
  src,
  venueName,
  size = 64,
  className,
  round = false,
  eager = false,
}: {
  src?: string | null;
  venueName: string;
  size?: number;
  className?: string;
  round?: boolean;
  eager?: boolean;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const url = typeof src === "string" ? src.trim() : "";
  if (!url || failedSrc === url) return null;

  return (
    <span
      data-venue-logo=""
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border/60 bg-neutral-500/90 shadow-sm",
        round && "rounded-full border-2 border-white/90 shadow-md",
        className
      )}
      style={{ width: size, height: size }}
    >
      <Image
        src={url}
        alt={venueName + " logo"}
        width={size}
        height={size}
        loading={eager ? "eager" : "lazy"}
        sizes={size + "px"}
        className={cn("h-full w-full object-contain", round ? "p-[9%]" : "p-1")}
        onError={() => setFailedSrc(url)}
      />
    </span>
  );
}
