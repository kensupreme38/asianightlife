import { useState } from "react";
import Image from "next/image";
import { Skeleton } from "@/components/ui/skeleton";

interface VenueGalleryProps {
  images: string[];
  venueName: string;
}

export const VenueGallery = ({ images, venueName }: VenueGalleryProps) => {
  const [hasError, setHasError] = useState(false);
  const currentSrc = images?.[0];

  const [previousSrc, setPreviousSrc] = useState(currentSrc);
  if (previousSrc !== currentSrc) {
    setPreviousSrc(currentSrc);
    setHasError(false);
  }

  if (!images || images.length === 0) {
    return (
      <Skeleton className="aspect-square md:aspect-video w-full rounded-lg" />
    );
  }

  return (
    <div className="relative aspect-square md:aspect-video w-full rounded-lg overflow-hidden group bg-muted/30">
      {hasError ? (
        <div className="h-full w-full bg-muted flex items-center justify-center">
          <div className="text-center text-muted-foreground">
            <div className="text-sm">Failed to load image</div>
            <div className="text-xs mt-1">Please try again later</div>
          </div>
        </div>
      ) : (
        <Image
          src={images[0]}
          alt={`${venueName} - Main venue image showing interior and atmosphere`}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-300"
          onError={() => setHasError(true)}
          priority
          fetchPriority="high"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 90vw, 1080px"
        />
      )}

      <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent pointer-events-none" />
    </div>
  );
};
