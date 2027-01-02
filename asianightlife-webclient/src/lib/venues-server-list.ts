import { EXCLUDE_DUPLICATE_VENUES } from "@/lib/duplicate-venues";
import { CITIES, matchesCity } from "@/lib/cities";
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
    logo_url: typeof venue.logo_url === "string" && venue.logo_url.trim() ? venue.logo_url.trim() : null,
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
      .select("id, slug, name, main_image_url, logo_url, category, address, price, status, country, phone, hours, images", { count: "exact" })
      .eq("status", "active")
      .or(EXCLUDE_DUPLICATE_VENUES);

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

export interface VenueCountsSummary {
  total: number;
  byCountry: Record<string, number>;
  byCitySlug: Record<string, number>;
}

/**
 * Single shared source of truth for active venue counts (used by Home, sitemap, llms.txt, llms-full.txt).
 */
export async function fetchVenueCountsSummary(): Promise<VenueCountsSummary> {
  const byCountry: Record<string, number> = {};
  const byCitySlug: Record<string, number> = {};
  let total = 0;

  try {
    const supabase = await createVenuesReader();
    const { data, error } = await supabase
      .from("venues")
      .select("country, address")
      .eq("status", "active")
      .or(EXCLUDE_DUPLICATE_VENUES);
    if (error || !data) return { total: 0, byCountry, byCitySlug };

    total = data.length;
    for (const row of data) {
      const country = String(row.country ?? "").trim();
      const address = String(row.address ?? "");
      if (country) {
        byCountry[country] = (byCountry[country] || 0) + 1;
      }
      for (const city of CITIES) {
        if (country && city.country.toLowerCase() !== country.toLowerCase()) continue;
        if (
          matchesCity(address, city.filterKey) ||
          (city.code === "singapore" && country.toLowerCase() === "singapore") ||
          (city.code === "phnom-penh" && country.toLowerCase() === "cambodia")
        ) {
          byCitySlug[city.slug] = (byCitySlug[city.slug] || 0) + 1;
          break;
        }
      }
    }
  } catch {
    // Return zeros on failure
  }

  return { total, byCountry, byCitySlug };
}

/**
 * Count active venues per country (read-only) for sitemap & coming-soon detection.
 */
export async function fetchVenueCountsByCountry(): Promise<Record<string, number>> {
  const { byCountry } = await fetchVenueCountsSummary();
  return byCountry;
}

/**
 * Fetch 4-6 related active venues (same city/country, prioritizing same category) for SSR internal linking.
 */
export async function fetchRelatedVenuesServer({
  currentVenueId,
  country,
  cityFilterKey,
  category,
  limit = 6,
}: {
  currentVenueId: string;
  country?: string;
  cityFilterKey?: string;
  category?: string;
  limit?: number;
}): Promise<Venue[]> {
  try {
    const supabase = await createVenuesReader();
    // Use the same query for every venue in a country so renders share cached data.
    // Fetch one extra row, then remove the current venue below.
    let query = supabase
      .from("venues")
      .select("id, name, slug, main_image_url, logo_url, category, address, price, rating, status, country, hours")
      .eq("status", "active")
      .or(EXCLUDE_DUPLICATE_VENUES);

    if (country && country !== "Unknown") {
      query = query.eq("country", country);
    }

    const { data, error } = await query
      .order("created_at", { ascending: false })
      .limit(81);

    if (error || !data?.length) return [];

    const mapped = data
      .filter((row) => String(row.id) !== currentVenueId)
      .slice(0, 80)
      .map((row) => mapRowToVenue(row as Record<string, unknown>));

    const scored = mapped.map((v) => {
      let score = 0;
      if (category && v.category.toLowerCase() === category.toLowerCase()) score += 4;
      if (cityFilterKey && matchesCity(v.address, cityFilterKey.toLowerCase())) score += 3;
      return { venue: v, score };
    });

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, limit).map((s) => s.venue);
  } catch {
    return [];
  }
}
