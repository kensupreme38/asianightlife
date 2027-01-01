import { EXCLUDE_DUPLICATE_VENUES } from "@/lib/duplicate-venues";
import { createVenuesReader } from "@/utils/supabase/venues-reader";
import { getVenueUrl } from "@/lib/venue-url";

export interface DirectoryVenue {
  name: string;
  address: string;
  path: string;
  logo_url?: string | null;
}

// Snapshot used only if the venue database cannot be read.
const FALLBACK_VENUES: DirectoryVenue[] = [
  {
    "name": "277 KTV",
    "address": "277 Geylang Road, Level 2, Singapore 389327",
    "path": "/singapore/277-ktv"
  },
  {
    "name": "Avatar KTV",
    "address": "35 Selegie Road, #05-26, Parklane Shopping Mall",
    "path": "/singapore/avatar-ktv"
  },
  {
    "name": "B12 KTV",
    "address": "Havelock 2 B1-19, Singapore 059763",
    "path": "/singapore/b12-ktv"
  },
  {
    "name": "Catwalk KTV (Largest KTV in SG 55 rooms)",
    "address": "Textile Centre level 7 (via lifts 7 or 8), Singapore 199018",
    "path": "/singapore/catwalk-ktv-largest-ktv-in-sg-55-rooms"
  },
  {
    "name": "Club Galaxy",
    "address": "10 Jalan Besar, #05-02, Sim Lim Tower",
    "path": "/singapore/club-galaxy"
  },
  {
    "name": "Club MG KTV",
    "address": "212A Syed Alwi Road level 2, Singapore 207745",
    "path": "/singapore/club-mg-ktv"
  },
  {
    "name": "Deluxe KTV (Singapore Girls)",
    "address": "Peninsula Plaza B1-07, Singapore 179098",
    "path": "/singapore/deluxe-ktv-singapore-girls"
  },
  {
    "name": "Deluxe Lido Palace",
    "address": "317 Outram Rd #05-01, Concorde Shopping Centre, Singapore 169075",
    "path": "/singapore/deluxe-lido-palace"
  },
  {
    "name": "District1 KTV",
    "address": "Cuppage Plaza B2-01, Singapore 228796",
    "path": "/singapore/district1-ktv"
  },
  {
    "name": "Elite KTV",
    "address": "New World Centre #02‑16, 1 Jalan Besar, Singapore 209037",
    "path": "/singapore/elite-ktv"
  },
  {
    "name": "Empire KTV",
    "address": "Orchard Plaza #05-20, 150 Orchard Road, Singapore 238841",
    "path": "/singapore/empire-ktv"
  },
  {
    "name": "Fyou KTV (ex Myth KTV)",
    "address": "Golden Mile Tower B1-35, Singapore 199589",
    "path": "/singapore/fyou-ktv-ex-myth-ktv"
  },
  {
    "name": "Gala KTV (ex BVL KTV)",
    "address": "217A Lavender Street, Singapore 338772",
    "path": "/singapore/gala-ktv-ex-bvl-ktv"
  },
  {
    "name": "Iconic KTV",
    "address": "35 Selegie Rd, #03-07, Parklane Shopping Mall",
    "path": "/singapore/iconic-ktv"
  },
  {
    "name": "Level9 / Space7 KTV",
    "address": "114 Middle Road, Level 7, 9, Singapore 188971",
    "path": "/singapore/level9-space7-ktv"
  },
  {
    "name": "Malay KTV",
    "address": "212A Syed Alwi Road Level 3, Singapore 207745",
    "path": "/singapore/malay-ktv"
  },
  {
    "name": "MEILI KTV",
    "address": "B1-00 TPI Building, 62 Cecil Street",
    "path": "/singapore/meili-ktv"
  },
  {
    "name": "New Lisbo KTV",
    "address": "2 Foch Road, Singapore 209252",
    "path": "/singapore/new-lisbo-ktv"
  },
  {
    "name": "Phoenix KTV (West Side)",
    "address": "Super Bowl Jurong Complex, 1 Yuan Ching Road #01-07, Singapore 618640",
    "path": "/singapore/phoenix-ktv-west-side"
  },
  {
    "name": "Supreme KTV",
    "address": "545 Orchard Road, #B1-22, Far East Shopping Centre",
    "path": "/singapore/supreme-ktv"
  },
  {
    "name": "UMe KTV",
    "address": "Hotel Royal 02‑02, Singapore 307964",
    "path": "/singapore/ume-ktv"
  }
];

export const SINGAPORE_DIRECTORY_MARKER = "<!--SG_VENUES-->";

const AREAS: { title: string; pattern: RegExp }[] = [
  { title: "Selegie Road and Parklane Shopping Mall", pattern: /selegie|parklane/i },
  { title: "Jalan Besar, Foch Road and Middle Road", pattern: /jalan besar|foch road|middle road/i },
  { title: "Orchard and Cuppage Plaza", pattern: /orchard|cuppage/i },
  { title: "Syed Alwi Road, Lavender Street and Golden Mile", pattern: /syed alwi|lavender street|golden mile|textile centre/i },
  { title: "Peninsula Plaza, Havelock, Outram Road and Cecil Street", pattern: /peninsula plaza|havelock|outram|cecil street/i },
  { title: "Geylang", pattern: /geylang/i },
  { title: "Jurong", pattern: /jurong|yuan ching/i },
];

export async function fetchSingaporeDirectory(): Promise<DirectoryVenue[]> {
  try {
    const supabase = await createVenuesReader();
    const { data, error } = await supabase
      .from("venues")
      .select("slug, name, country, address, logo_url")
      .eq("status", "active")
      .or(EXCLUDE_DUPLICATE_VENUES);
    if (error || !data) throw new Error(error?.message || "No venue data");

    const seen = new Set<string>();
    const venues: DirectoryVenue[] = [];
    for (const row of data) {
      const name = String(row.name ?? "");
      const address = String(row.address ?? "");
      const path = getVenueUrl({
        slug: row.slug ? String(row.slug) : undefined,
        name,
        country: row.country ? String(row.country) : "",
        address,
      });
      if (!path.startsWith("/singapore/") || seen.has(path)) continue;
      seen.add(path);
      venues.push({ name, address, path, logo_url: typeof row.logo_url === "string" && row.logo_url.trim() ? row.logo_url.trim() : null });
    }
    return venues.sort((a, b) => a.name.localeCompare(b.name, "en"));
  } catch (error) {
    console.error("Unable to load Singapore venue directory:", error);
    return FALLBACK_VENUES;
  }
}

function clean(value: string): string {
  return value.replace(/[\r\n]+/g, " ").replace(/[\[\]|<>*_]/g, "\\$&").trim();
}

export function displayVenueName(name: string): string {
  return clean(name.replace(/\s*\((?:Largest KTV in SG 55 rooms|Singapore Girls)\)/gi, ""));
}

export function buildSingaporeDirectory(venues: DirectoryVenue[]): string {
  if (!venues.length) {
    return "## Singapore KTV Venues by Area\n\nBrowse the [Singapore nightlife page](/singapore-nightlife) for current venues.";
  }
  const groups = new Map<string, DirectoryVenue[]>();
  for (const area of AREAS) groups.set(area.title, []);
  const other = "Other Singapore Locations";
  for (const venue of [...venues].sort((a, b) => a.name.localeCompare(b.name, "en"))) {
    const area = AREAS.find((a) => a.pattern.test(venue.address))?.title ?? other;
    if (!groups.has(area)) groups.set(area, []);
    groups.get(area)!.push(venue);
  }

  const parts = [
    "## Singapore KTV Venues by Area",
    "Choose a venue near your hotel, dinner plans or the place where your group will meet. The directory below links to the " +
      venues.length +
      " active Singapore venues currently listed on Asia Night Life, grouped by their listed addresses. Open a venue page for its details, and confirm the entrance, floor and unit when booking.",
  ];
  for (const [title, items] of groups) {
    if (!items.length) continue;
    const rows = items.map(
      (v) => {
        const logo = v.logo_url
          ? "![" + displayVenueName(v.name) + ' logo](' + v.logo_url + ' "venue-logo") '
          : "";
        return "| " + logo + "[" + displayVenueName(v.name) + "](" + v.path + ") | " + clean(v.address) + " |";
      }
    );
    parts.push(
      "### " + title + "\n\n| Venue | Address |\n|-------|---------|\n" + rows.join("\n")
    );
  }
  return parts.join("\n\n");
}
