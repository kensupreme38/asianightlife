import { EXCLUDE_DUPLICATE_VENUES } from "@/lib/duplicate-venues";
import { NextResponse } from "next/server";
import { SITE_URL } from "@/lib/seo";
import { createVenuesReader } from "@/utils/supabase/venues-reader";
import { getVenueUrl } from "@/lib/venue-url";
import { formatOpeningHoursDisplay } from "@/lib/opening-hours";
import { hasIndicativePrice } from "@/lib/venue-schema";
import { fetchActiveDJs } from "@/lib/dj-server";

export const revalidate = 3600;

export async function GET() {
  const lines: string[] = [
    "# Asia Night Life — Full Directory Index",
    "",
    `> Canonical source: ${SITE_URL}`,
    "> All venue and DJ entries below are read directly from the live Asia Night Life database.",
    "",
  ];

  try {
    const supabase = await createVenuesReader();
    const { data: venues } = await supabase
      .from("venues")
      .select("name, slug, category, country, address, price, hours, updated_at")
      .eq("status", "active")
      .or(EXCLUDE_DUPLICATE_VENUES)
      .order("country", { ascending: true })
      .order("name", { ascending: true });

    lines.push(`## Active Venues (${venues?.length ?? 0})`, "");
    for (const v of venues ?? []) {
      const path = getVenueUrl({
        slug: v.slug ? String(v.slug) : undefined,
        name: String(v.name ?? ""),
        country: v.country ? String(v.country) : "",
        address: String(v.address ?? ""),
      });
      const formattedHours = formatOpeningHoursDisplay(v.hours, "");
      const parts = [
        v.category ? `Category: ${v.category}` : "",
        v.country ? `Country: ${v.country}` : "",
        v.address ? `Address: ${v.address}` : "",
        hasIndicativePrice(v.price) ? `Price: ${v.price}` : "",
        formattedHours ? `Hours: ${formattedHours}` : "",
      ].filter(Boolean);
      lines.push(`- [${v.name}](${SITE_URL}${path}) — ${parts.join(" | ")}`);
    }
  } catch {
    lines.push("## Active Venues", "", "Temporarily unavailable.");
  }

  lines.push("");

  const djs = await fetchActiveDJs();
  lines.push(`## Active DJs (${djs.length})`, "");
  for (const dj of djs) {
    const parts = [
      dj.country ? `Country: ${dj.country}` : "",
      dj.genres.length > 0 ? `Genres: ${dj.genres.join(", ")}` : "",
      `Rank: #${dj.rank}`,
    ].filter(Boolean);
    lines.push(`- [${dj.name}](${SITE_URL}/dj/${dj.id}) — ${parts.join(" | ")}`);
  }

  lines.push("");

  return new NextResponse(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
