// Duplicate public listings remain stored in Supabase but are hidden from public discovery.
const DUPLICATE_VENUE_SLUGS = new Map<string, string>([
  ["m-village-hotel-kim-ma-2", "m-village-hotel-kim-ma"],
  ["1127-ktv-2", "1127-ktv"],
]);

export const EXCLUDE_DUPLICATE_VENUES =
  "slug.is.null,slug.not.in.(" + Array.from(DUPLICATE_VENUE_SLUGS.keys()).join(",") + ")";

export function canonicalVenueSlug(slug: string): string {
  return DUPLICATE_VENUE_SLUGS.get(slug) ?? slug;
}

export function duplicateOriginalSlug(slug: unknown): string | undefined {
  return typeof slug === "string" ? DUPLICATE_VENUE_SLUGS.get(slug) : undefined;
}
