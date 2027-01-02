import { notFound, permanentRedirect } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import HomeClient from "@/components/home/HomeClient";
import { buildLocalePath, buildLocaleUrl, generatePageMetadata } from "@/lib/seo";
import { fetchVenuesPage, fetchVenueCountsSummary } from "@/lib/venues-server-list";
import { schemaTypeForCategory } from "@/lib/venue-schema";
import { getVenueUrl } from "@/lib/venue-url";

export const revalidate = 300;

export async function generateStaticParams() {
  return [{ locale: "en", page: "2" }, { locale: "en", page: "3" }];
}

type Props = {
  params: Promise<{ locale: string; page: string }>;
};

function parsePage(raw: string): number | null {
  if (!/^\d+$/.test(raw)) return null;
  const n = parseInt(raw, 10);
  return Number.isFinite(n) && n >= 1 ? n : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, page: rawPage } = await params;
  const page = parsePage(rawPage);
  if (!page || page < 2) {
    return { title: "404 - Page Not Found | Asia Night Life", robots: { index: false, follow: true } };
  }

  return generatePageMetadata({
    locale,
    path: `/page/${page}`,
    title: `Asia Nightlife Venues – Page ${page} | Asia Night Life`,
    description: `Browse verified KTVs, nightclubs, live houses and VIP lounges across Southeast Asia — Page ${page}. Book 24/7 via WhatsApp concierge.`,
    openGraph: {
      title: `Asia Nightlife Venues – Page ${page} | Asia Night Life`,
      description: `Browse verified nightlife venues across Southeast Asia — Page ${page}.`,
      type: "website",
    },
  });
}

export default async function HomePaginatedPage({ params }: Props) {
  const { locale, page: rawPage } = await params;
  setRequestLocale(locale);

  const page = parsePage(rawPage);
  if (!page) notFound();
  if (page === 1) permanentRedirect(buildLocalePath(locale, ""));

  const [{ venues, total }, countsSummary] = await Promise.all([
    fetchVenuesPage({ page, pageSize: 12 }),
    fetchVenueCountsSummary(),
  ]);

  if (venues.length === 0) notFound();

  const itemListLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `Nightlife Venues – Page ${page} — Asia Night Life`,
    numberOfItems: venues.length,
    itemListElement: venues.map((venue, index) => {
      const venuePath = getVenueUrl({
        slug: venue.slug,
        name: venue.name,
        country: venue.country,
        address: venue.address,
      });
      const venueUrl = buildLocaleUrl(locale, venuePath);
      return {
        "@type": "ListItem",
        position: (page - 1) * 12 + index + 1,
        url: venueUrl,
        name: venue.name,
        item: {
          "@type": schemaTypeForCategory(venue.category),
          name: venue.name,
          url: venueUrl,
        },
      };
    }),
  };

  return (
    <>
      <HomeClient
        initialVenues={venues}
        initialTotal={total}
        initialPage={page}
        initialCountryCounts={countsSummary.byCountry}
        initialCityCounts={countsSummary.byCitySlug}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListLd) }}
      />
    </>
  );
}
