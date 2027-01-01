'use client';

import { useState, useEffect } from "react";
import { VenueCard } from "@/components/home/VenueCard";
import { Link } from "@/i18n/routing";
import { Venue } from "@/hooks/use-venues";
import { ArrowRight, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";

interface RelatedVenuesProps {
  currentVenueId: string;
  category?: string;
  country?: string;
  initialLimit?: number;
  initialVenues?: Venue[];
}

function mapApiVenueToVenue(venue: any): Venue {
  return {
    id: String(venue.id),
    slug: venue.slug,
    name: venue.name,
    main_image_url: venue.main_image_url || "",
    logo_url: venue.logo_url || null,
    imageHint: "ktv lounge",
    category: venue.category,
    address: venue.address || "",
    price: venue.price || "",
    rating: Number(venue.rating ?? 4.5),
    status: venue.status === "closed" ? "closed" : "open",
    country: venue.country || "Unknown",
    phone: venue.phone,
    hours: venue.hours,
    description: venue.description,
    images: venue.images || [],
  };
}

/**
 * Related Venues — loads from the same `/api/venues` source as the rest of the site (Supabase), not data.ts.
 */
export const RelatedVenues = ({
  currentVenueId,
  category,
  country,
  initialLimit = 6,
  initialVenues,
}: RelatedVenuesProps) => {
  const [showAll, setShowAll] = useState(false);
  const [allRelatedVenues, setAllRelatedVenues] = useState<Venue[]>(initialVenues ?? []);

  useEffect(() => {
    if (initialVenues && initialVenues.length > 0) return;
    let cancelled = false;

    async function load() {
      try {
        const params = new URLSearchParams({
          limit: "80",
          offset: "0",
        });
        if (category) params.set("category", category);
        if (country) params.set("country", country);

        const res = await fetch(`/api/venues?${params.toString()}`, { cache: "no-store" });
        if (!res.ok || cancelled) return;
        const json = await res.json();
        const raw = json.venues || [];
        const mapped: Venue[] = raw.map(mapApiVenueToVenue).filter((v: Venue) => v.id !== currentVenueId);
        if (!cancelled) setAllRelatedVenues(mapped);
      } catch {
        if (!cancelled) setAllRelatedVenues([]);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [currentVenueId, category, country, initialVenues]);

  if (allRelatedVenues.length === 0) {
    return null;
  }

  const displayedVenues = showAll ? allRelatedVenues : allRelatedVenues.slice(0, initialLimit);
  const hasMore = allRelatedVenues.length > initialLimit;

  return (
    <section className="border-t border-border/40 py-8" aria-labelledby="related-venues-heading">
      <div className="container px-0 md:px-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 id="related-venues-heading" className="text-2xl md:text-3xl font-bold mb-2 font-headline">
              <span className="gradient-text">
                {category && country
                  ? `More ${category}s in ${country}`
                  : category
                  ? `More ${category}s`
                  : country
                  ? `More Venues in ${country}`
                  : "Related Venues"}
              </span>
            </h2>
            <p className="text-muted-foreground text-sm">
              Discover similar venues you might like
            </p>
          </div>
          <Link
            href="/"
            prefetch={true}
            className="hidden md:flex items-center gap-2 text-primary hover:underline text-sm font-medium"
          >
            View All
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 md:gap-6 items-stretch">
          {displayedVenues.map((venue) => (
            <div key={venue.id} className="h-full min-w-0"><VenueCard venue={venue} /></div>
          ))}
        </div>

        {hasMore && !showAll && (
          <div className="text-center mt-8">
            <Button
              onClick={() => setShowAll(true)}
              variant="outline"
              className="gap-2"
            >
              Show More ({allRelatedVenues.length - initialLimit} more venues)
              <ChevronDown className="h-4 w-4" />
            </Button>
          </div>
        )}

        <div className="text-center mt-8">
          <Link
            href="/"
            prefetch={true}
            className="inline-flex items-center gap-2 text-primary hover:underline font-medium"
          >
            View All Venues
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
};
