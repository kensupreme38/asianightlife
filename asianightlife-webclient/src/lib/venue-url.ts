import { detectCityFromVenue, getVenuePath } from "./cities";
import { getVenueSlug } from "./slug-utils";

export function getVenueUrl(
  venue: { slug?: string; name: string; country?: string | null; address?: string | null }
): string {
  const slug = getVenueSlug(venue);
  const city = detectCityFromVenue(venue.country ?? "", venue.address ?? "");
  if (city) {
    return getVenuePath(city.code, slug);
  }
  const fallbackCountry = (venue.country ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return getVenuePath(fallbackCountry || "asia", slug);
}
