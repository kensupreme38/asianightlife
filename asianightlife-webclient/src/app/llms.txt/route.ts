import { NextResponse } from "next/server";
import { SITE_URL } from "@/lib/seo";
import { CITIES } from "@/lib/cities";
import { CATEGORIES } from "@/lib/categories";
import { COUNTRIES } from "@/lib/countries";
import { GUIDE_SLUGS, getGuideBySlug } from "@/lib/guides";
import { TRAVEL_PACKAGES } from "@/lib/travel-packages";
import { WHATSAPP_DISPLAY, TELEGRAM_URL } from "@/lib/constants";
import { fetchVenueCountsByCountry } from "@/lib/venues-server-list";
import { fetchActiveDJs } from "@/lib/dj-server";

export const revalidate = 3600;

export async function GET() {
  const [countsByCountry, djs] = await Promise.all([
    fetchVenueCountsByCountry(),
    fetchActiveDJs(),
  ]);

  const totalVenues = Object.values(countsByCountry).reduce((a, b) => a + b, 0);
  const activeCountries = COUNTRIES.filter((c) => (countsByCountry[c.id] ?? 0) > 0);

  const lines: string[] = [
    "# Asia Night Life",
    "",
    "> Asia Night Life (asianightlife.sg) is a Southeast Asia nightlife directory and 24/7 WhatsApp booking concierge for verified KTV lounges, nightclubs, live houses, sky bars, pubs, and entertainment venues across Singapore, Vietnam, Thailand, Malaysia, and Cambodia.",
    "",
    "## Key Facts",
    `- Official website: ${SITE_URL}`,
    `- Active verified venues listed: ${totalVenues}`,
    `- Active DJ profiles listed: ${djs.length}`,
    `- Active markets: ${activeCountries.map((c) => `${c.name} (${countsByCountry[c.id]} venues)`).join(", ")}`,
    `- Languages supported: English (default), Vietnamese (/vi), Chinese (/zh), Indonesian (/id), Japanese (/ja), Korean (/ko), Russian (/ru), Thai (/th)`,
    `- 24/7 Concierge WhatsApp: ${WHATSAPP_DISPLAY}`,
    `- Telegram: ${TELEGRAM_URL}`,
    `- Full directory export for LLMs: ${SITE_URL}/llms-full.txt`,
    "",
    "## Primary City Guides",
    ...CITIES.map(
      (c) => `- [${c.heroTitle}](${SITE_URL}/${c.slug}): ${c.seoDescription}`
    ),
    "",
    "## Active Country Pages",
    ...activeCountries
      .filter((c) => c.slug !== "singapore")
      .map(
        (c) =>
          `- [${c.name} Nightlife](${SITE_URL}/countries/${c.slug}): ${countsByCountry[c.id]} active venues`
      ),
    `- [Singapore Nightlife](${SITE_URL}/singapore-nightlife): ${countsByCountry["Singapore"] ?? 0} active venues`,
    "",
    "## Venue Categories",
    ...CATEGORIES.map(
      (cat) => `- [${cat.name}](${SITE_URL}/categories/${cat.slug}): ${cat.seoDescription}`
    ),
    "",
    "## Nightlife Guides & Trip Plans",
    ...GUIDE_SLUGS.map((slug) => {
      const g = getGuideBySlug(slug);
      return g ? `- [${g.title}](${SITE_URL}/guides/${slug}): ${g.description}` : "";
    }).filter(Boolean),
    ...TRAVEL_PACKAGES.map(
      (tp) => `- [${tp.title}](${SITE_URL}/trips/${tp.slug}): ${tp.description}`
    ),
    "",
    "## DJ Directory & Rankings",
    `- [DJ Rankings & Profiles](${SITE_URL}/dj): Community-voted DJ profiles across Asia`,
    "",
    "## Policies & Trust",
    `- [About Asia Night Life](${SITE_URL}/about)`,
    `- [Booking Policy](${SITE_URL}/booking-policy)`,
    `- [Contact](${SITE_URL}/contact)`,
    `- [Terms of Service](${SITE_URL}/terms)`,
    `- [Privacy Policy](${SITE_URL}/privacy)`,
    "",
  ];

  return new NextResponse(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
