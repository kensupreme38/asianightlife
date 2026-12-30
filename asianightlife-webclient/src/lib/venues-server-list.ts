import { matchesCity } from "@/lib/cities";
import { getVenueSlug } from "@/lib/slug-utils";
import { createVenuesReader } from "@/utils/supabase/venues-reader";
import type { Venue } from "@/hooks/use-venues";

export interface FetchVenuesPageOptions {
  country?: string;
  city?: string;
  category?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}

function mapRowToVenue(venue: Record<string, unknown>): Venue {
  return {
    id: String(venue.id ?? ""),
    slug: getVenueSlug({
      slug: venue.slug as string | undefined,
      name: String(venue.name ?? ""),
    }),
    name: String(venue.name ?? ""),
    main_image_url: String(venue.main_image_url ?? ""),
    imageHint: "ktv lounge",
    category: String(venue.category ?? ""),
    address: String(venue.address ?? ""),
    price: String(venue.price ?? ""),
    rating: Number(venue.rating || 4.5),
    status: venue.status === "closed" ? "closed" : "open",
    country: String(venue.country ?? "Unknown"),
    phone: (venue.phone as string) || undefined,
    hours: (venue.hours as string | Record<string, string | undefined>) || undefined,
    description: (venue.description as string) || undefined,
    images: Array.isArray(venue.images) ? (venue.images as string[]) : [],
  };
}

/**
 * Server-side paginated venues fetcher (read-only) for SSR & ISR.
 * Matches /api/venues filtering logic so initial SSR HTML contains crawlable venue links.
 */
export async function fetchVenuesPage({
  country,
  city,
  category,
  search,
  page = 1,
  pageSize = 12,
}: FetchVenuesPageOptions = {}): Promise<{ venues: Venue[]; total: number }> {
  const safePage = Number.isFinite(page) && page >= 1 ? Math.floor(page) : 1;
  const offset = (safePage - 1) * pageSize;

  try {
    const supabase = await createVenuesReader();
    let query = supabase
      .from("venues")
      .select("*", { count: "exact" })
      .eq("status", "active");

    if (search) {
      query = query.or(
        `name.ilike.%${search}%,address.ilike.%${search}%,description.ilike.%${search}%`
      );
    }
    if (country && country !== "all") {
      query = query.eq("country", country);
    }
    if (category && category !== "all") {
      query = query.eq("category", category);
    }

    const orderedQuery = query.order("created_at", { ascending: false });

    if (city && city !== "all") {
      const { data: dbVenues, error } = await orderedQuery;
      if (error || !dbVenues) return { venues: [], total: 0 };
      const cityFiltered = dbVenues.filter((venue) =>
        matchesCity(String(venue.address || ""), city.toLowerCase())
      );
      return {
        venues: cityFiltered
          .slice(offset, offset + pageSize)
          .map((row) => mapRowToVenue(row as Record<string, unknown>)),
        total: cityFiltered.length,
      };
    }

    const { data: dbVenues, error, count } = await orderedQuery.range(
      offset,
      offset + pageSize - 1
    );
    if (error || !dbVenues) return { venues: [], total: 0 };

    return {
      venues: dbVenues.map((row) => mapRowToVenue(row as Record<string, unknown>)),
      total: count ?? dbVenues.length,
    };
  } catch {
    return { venues: [], total: 0 };
  }
}

/**
 * Count active venues per country (read-only) for sitemap & coming-soon detection.
 */
export async function fetchVenueCountsByCountry(): Promise<Record<string, number>> {
  const counts: Record<string, number> = {};
  try {
    const supabase = await createVenuesReader();
    const { data, error } = await supabase
      .from("venues")
      .select("country")
      .eq("status", "active");
    if (error || !data) return counts;
    for (const row of data) {
      const country = String(row.country ?? "").trim();
      if (country) {
        counts[country] = (counts[country] || 0) + 1;
      }
    }
  } catch {
    // Return empty counts on failure
  }
  return counts;
}
