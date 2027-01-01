import { EXCLUDE_DUPLICATE_VENUES, canonicalVenueSlug, duplicateOriginalSlug } from "@/lib/duplicate-venues";
import { generateSlug, getVenueSlug, legacyGenerateSlug } from "@/lib/slug-utils";
import { createVenuesReader } from "@/utils/supabase/venues-reader";

/** Unified shape for metadata / JSON-LD (from Supabase). */
export type VenueMeta = {
  name: string;
  category: string;
  country: string;
  address?: string | null;
  description?: string | null;
  description_i18n?: Record<string, string> | null;
  main_image_url?: string | null;
  /** Optional venue logo URL */
  logo_url?: string | null;
  images?: string[] | null;
  hours?: string | null;
  phone?: string | null;
  price?: string | null;
  updated_at?: string | null;
  /** Canonical path segment for links */
  pathSlug: string;
};

/** Full venue row for server → client hydration (avoids soft 404). */
export type VenueRecord = {
  id: string;
  name: string;
  slug: string;
  category: string;
  country: string;
  address: string;
  description: string;
  description_i18n?: Record<string, string> | null;
  main_image_url: string;
  /** Optional venue logo URL (empty when the venue has no logo) */
  logo_url?: string | null;
  images: string[];
  hours: string;
  phone: string;
  price: string;
  rating?: number | null;
  status: string;
  mapEmbedUrl?: string;
  updated_at?: string | null;
};

function rowToMeta(row: Record<string, unknown>): VenueMeta {
  const images = row.images;
  return {
    name: String(row.name ?? ""),
    category: String(row.category ?? ""),
    country: String(row.country ?? ""),
    address: (row.address as string) ?? null,
    description: (row.description as string) ?? null,
    description_i18n: parseDescriptionI18n(row.description_i18n),
    main_image_url: (row.main_image_url as string) ?? null,
    logo_url: typeof row.logo_url === "string" && row.logo_url.trim() ? row.logo_url.trim() : null,
    images: Array.isArray(images) ? (images as string[]) : [],
    hours: (row.hours as string) ?? null,
    phone: (row.phone as string) ?? null,
    price: (row.price as string) ?? null,
    updated_at: (row.updated_at as string) ?? null,
    pathSlug: getVenueSlug({
      slug: row.slug as string | undefined,
      name: String(row.name ?? ""),
    }),
  };
}

export function rowToVenueRecord(row: Record<string, unknown>): VenueRecord {
  const images = row.images;
  return {
    id: String(row.id ?? ""),
    name: String(row.name ?? ""),
    slug: getVenueSlug({
      slug: row.slug as string | undefined,
      name: String(row.name ?? ""),
    }),
    category: String(row.category ?? ""),
    country: String(row.country ?? ""),
    address: String(row.address ?? ""),
    description: String(row.description ?? ""),
    description_i18n: parseDescriptionI18n(row.description_i18n),
    main_image_url: String(row.main_image_url ?? ""),
    logo_url: typeof row.logo_url === "string" && row.logo_url.trim() ? row.logo_url.trim() : null,
    images: Array.isArray(images) ? (images as string[]) : [],
    hours: String(row.hours ?? ""),
    phone: String(row.phone ?? ""),
    price: String(row.price ?? ""),
    rating: row.rating != null ? Number(row.rating) : null,
    status: String(row.status ?? "active"),
    mapEmbedUrl: (row.map_embed_url as string) || undefined,
    updated_at: (row.updated_at as string) ?? null,
  };
}

function isNumericId(slug: string): boolean {
  return /^\d+$/.test(slug);
}

/**
 * Resolve venue for server components from Supabase.
 */
export async function resolveVenueBySlug(requestedSlug: string): Promise<VenueMeta | null> {
  const slug = canonicalVenueSlug(requestedSlug);
  try {
    const supabase = await createVenuesReader();
    const bySlug = await supabase
      .from("venues")
      .select("*")
      .eq("status", "active")
      .eq("slug", slug)
      .maybeSingle();

    if (!bySlug.error && bySlug.data) {
      return rowToMeta(bySlug.data as Record<string, unknown>);
    }

    const { data: activeVenues, error: listError } = await supabase
      .from("venues")
      .select("*")
      .eq("status", "active")
      .or(EXCLUDE_DUPLICATE_VENUES);

    if (!listError && activeVenues?.length) {
      const matched = activeVenues.find(
        (row) =>
          generateSlug(String(row.name ?? "")) === slug ||
          legacyGenerateSlug(String(row.name ?? "")) === slug
      );
      if (matched) {
        return rowToMeta(matched as Record<string, unknown>);
      }
    }

    if (isNumericId(slug) || /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(slug)) {
      const byId = await supabase
        .from("venues")
        .select("*")
        .eq("status", "active")
        .eq("id", slug)
        .maybeSingle();
      if (!byId.error && byId.data) {
        const original = duplicateOriginalSlug(byId.data.slug);
        if (original) return resolveVenueBySlug(original);
        return rowToMeta(byId.data as Record<string, unknown>);
      }
    }
  } catch (e) {
    if (process.env.NODE_ENV === "development") {
      console.error("[resolveVenueBySlug]", e);
    }
  }

  if (process.env.NODE_ENV === "development") {
    console.warn("[resolveVenueBySlug] Venue not found in database:", slug);
  }

  return null;
}

/** Full venue row for page hydration (same lookup rules as resolveVenueBySlug). */
export async function resolveVenueRecordBySlug(slug: string): Promise<VenueRecord | null> {
  const meta = await resolveVenueBySlug(slug);
  if (!meta) return null;

  try {
    const supabase = await createVenuesReader();
    const pathSlug = meta.pathSlug;

    const bySlug = await supabase
      .from("venues")
      .select("*")
      .eq("status", "active")
      .eq("slug", pathSlug)
      .maybeSingle();
    if (!bySlug.error && bySlug.data) {
      return rowToVenueRecord(bySlug.data as Record<string, unknown>);
    }

    const { data: activeVenues } = await supabase
      .from("venues")
      .select("*")
      .eq("status", "active")
      .or(EXCLUDE_DUPLICATE_VENUES);

    const matched = activeVenues?.find(
      (row) =>
        getVenueSlug({ slug: row.slug as string | undefined, name: String(row.name ?? "") }) === pathSlug ||
        generateSlug(String(row.name ?? "")) === pathSlug ||
        legacyGenerateSlug(String(row.name ?? "")) === pathSlug
    );
    if (matched) {
      return rowToVenueRecord(matched as Record<string, unknown>);
    }
  } catch (e) {
    if (process.env.NODE_ENV === "development") {
      console.error("[resolveVenueRecordBySlug]", e);
    }
  }

  return null;
}

export type VenueReviewForSchema = {
  author: string;
  rating: number;
  review_text: string;
  review_date?: string | null;
};

/** Published reviews for JSON-LD AggregateRating / Review schema */
export async function fetchPublishedVenueReviews(
  venueSlug: string
): Promise<VenueReviewForSchema[]> {
  try {
    const supabase = await createVenuesReader();
    const { data, error } = await supabase
      .from("venue_reviews")
      .select("author, rating, review_text, review_date")
      .eq("status", "published")
      .eq("venue_slug", venueSlug)
      .order("review_date", { ascending: false })
      .limit(10);

    if (error || !data?.length) return [];

    return data.map((r) => ({
      author: String(r.author ?? "Guest"),
      rating: Number(r.rating) || 5,
      review_text: String(r.review_text ?? ""),
      review_date: (r.review_date as string) ?? null,
    }));
  } catch {
    return [];
  }
}

const MIN_LOCALIZED_DESC_CHARS = 80;

export function parseDescriptionI18n(raw: unknown): Record<string, string> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof v === "string" && v.trim().length > 0) {
      out[k] = v.trim();
    }
  }
  return out;
}

/** Return locales that have real localized content for a venue (always includes "en"). */
export function getAvailableVenueLocales(
  descriptionI18n?: Record<string, string> | null
): string[] {
  const locales = ["en"];
  if (!descriptionI18n) return locales;
  for (const loc of ["vi", "zh", "id", "ja", "ko", "ru", "th"]) {
    const val = descriptionI18n[loc];
    if (typeof val === "string" && val.trim().length >= MIN_LOCALIZED_DESC_CHARS) {
      locales.push(loc);
    }
  }
  return locales;
}

/** Pick the best description for the requested locale, plus whether it is genuinely localized. */
export function getLocalizedVenueDescription(
  venue: { description?: string | null; description_i18n?: Record<string, string> | null },
  locale: string
): { text: string; isLocalized: boolean } {
  if (locale === "en") {
    return { text: String(venue.description ?? ""), isLocalized: true };
  }
  const localized = venue.description_i18n?.[locale];
  if (typeof localized === "string" && localized.trim().length >= MIN_LOCALIZED_DESC_CHARS) {
    return { text: localized.trim(), isLocalized: true };
  }
  return { text: String(venue.description ?? ""), isLocalized: false };
}
