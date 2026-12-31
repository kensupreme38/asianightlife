import { notFound, permanentRedirect } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import { CountryLandingClient } from "@/components/browse/CountryLandingClient";
import { getCountryBySlug } from "@/lib/countries";
import { buildLocalePath, generatePageMetadata } from "@/lib/seo";
import { generateCountrySEOContent } from "@/lib/seo-content";
import { localizeCountry } from "@/lib/seo-i18n";
import { fetchVenuesPage, fetchVenueCountsSummary } from "@/lib/venues-server-list";

export const revalidate = 300;

export async function generateStaticParams() {
  return [{ locale: "en", slug: "vietnam", page: "2" }];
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
  const country = getCountryBySlug(slug);
  const page = parsePage(rawPage);
  if (!country || !page || page < 2) {
    return { title: "404 - Page Not Found | Asia Night Life", robots: { index: false, follow: true } };
  }

  const seo = generateCountrySEOContent(country, locale);
  const canonicalBarePath =
    slug === "singapore" ? `/singapore-nightlife/page/${page}` : undefined;

  return generatePageMetadata({
    locale,
    path: `/countries/${slug}/page/${page}`,
    canonicalBarePath,
    title: `${country.name} Nightlife – Page ${page} | Asia Night Life`,
    description: seo.description,
    keywords: seo.keywords.join(", "),
    openGraph: { title: `${country.name} Nightlife – Page ${page}`, description: seo.description, type: "website" },
  });
}

export default async function CountryPaginatedPage({ params }: Props) {
  const { slug, page: rawPage, locale } = await params;
  setRequestLocale(locale);

  const country = getCountryBySlug(slug);
  const page = parsePage(rawPage);
  if (!country || !page) notFound();
  if (page === 1) permanentRedirect(buildLocalePath(locale, `/countries/${slug}`));

  const [{ venues, total }, countsSummary] = await Promise.all([
    fetchVenuesPage({ country: country.id, page, pageSize: 12 }),
    fetchVenueCountsSummary(),
  ]);
  if (venues.length === 0) notFound();

  const localizedCountry = localizeCountry(country, locale);
  return (
    <CountryLandingClient
      country={localizedCountry}
      initialVenues={venues}
      initialTotal={total}
      initialPage={page}
      initialCountryCounts={countsSummary.byCountry}
      initialCityCounts={countsSummary.byCitySlug}
    />
  );
}
