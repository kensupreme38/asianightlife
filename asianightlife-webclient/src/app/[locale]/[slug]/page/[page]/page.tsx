import { notFound, permanentRedirect } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import { CityLandingClient } from "@/components/city/CityLandingClient";
import { getCityBySlug } from "@/lib/cities";
import { buildLocalePath, generatePageMetadata } from "@/lib/seo";
import { generateCitySEOContent } from "@/lib/seo-content";
import { localizeCity } from "@/lib/seo-i18n";
import { fetchVenuesPage } from "@/lib/venues-server-list";

export const revalidate = 300;

export async function generateStaticParams() {
  return [{ locale: "en", slug: "singapore-nightlife", page: "2" }];
}

type Props = {
  params: Promise<{ slug: string; page: string; locale: string }>;
};

function parsePage(raw: string): number | null {
  if (!/^\d+$/.test(raw)) return null;
  const n = parseInt(raw, 10);
  return Number.isFinite(n) && n >= 1 ? n : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, page: rawPage, locale } = await params;
  const city = getCityBySlug(slug);
  const page = parsePage(rawPage);
  if (!city || !page || page < 2) {
    return { title: "404 - Page Not Found | Asia Night Life", robots: { index: false, follow: true } };
  }

  const seo = generateCitySEOContent(city, locale);
  return generatePageMetadata({
    locale,
    path: `/${slug}/page/${page}`,
    title: `${city.name} Nightlife – Page ${page} | Asia Night Life`,
    description: seo.description,
    keywords: seo.keywords.join(", "),
    openGraph: { title: `${city.name} Nightlife – Page ${page}`, description: seo.description, type: "website" },
  });
}

export default async function CityPaginatedPage({ params }: Props) {
  const { slug, page: rawPage, locale } = await params;
  setRequestLocale(locale);

  const city = getCityBySlug(slug);
  const page = parsePage(rawPage);
  if (!city || !page) notFound();
  if (page === 1) permanentRedirect(buildLocalePath(locale, `/${slug}`));

  const { venues, total } = await fetchVenuesPage({
    country: city.country,
    city: city.filterKey,
    page,
    pageSize: 12,
  });
  if (venues.length === 0) notFound();

  const localizedCity = localizeCity(city, locale);
  return (
    <CityLandingClient
      city={localizedCity}
      initialVenues={venues}
      initialTotal={total}
      initialPage={page}
    />
  );
}
