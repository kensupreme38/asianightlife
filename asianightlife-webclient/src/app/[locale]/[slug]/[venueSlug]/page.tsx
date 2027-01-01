import { notFound, permanentRedirect } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import VenueDetailClient from "@/components/venue/VenueDetailClient";
import { getCityByCode } from "@/lib/cities";
import { getCountryById, getCountryHref } from "@/lib/countries";
import {
  resolveVenueBySlug,
  resolveVenueRecordBySlug,
  fetchPublishedVenueReviews,
  getAvailableVenueLocales,
  getLocalizedVenueDescription,
} from "@/lib/venue-server";
import { fetchRelatedVenuesServer, fetchVenuesPage } from "@/lib/venues-server-list";
import { getVenueUrl } from "@/lib/venue-url";
import { buildLocalePath, buildLocaleUrl, generatePageMetadata, SITE_URL } from "@/lib/seo";
import { venueSEOForLocale } from "@/lib/seo-i18n";
import { buildVenueJsonLd, buildVenueFaqItems, buildVenueFaqJsonLd } from "@/lib/venue-schema";
import type { Metadata } from "next";

export const revalidate = 300;

export async function generateStaticParams() {
  try {
    const { venues } = await fetchVenuesPage({ page: 1, pageSize: 300 });
    return venues.map((venue) => {
      const path = getVenueUrl({
        slug: venue.slug,
        name: venue.name,
        country: venue.country,
        address: venue.address,
      });
      const [, slug, venueSlug] = path.split("/");
      return { locale: "en", slug: slug || "singapore", venueSlug: venueSlug || venue.slug };
    });
  } catch {
    return [{ locale: "en", slug: "singapore", venueSlug: "ume-ktv" }];
  }
}

type Props = {
  params: Promise<{ slug: string; venueSlug: string; locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, venueSlug, locale } = await params;
  setRequestLocale(locale);
  const city = getCityByCode(slug);
  if (!city) {
    return {
      title: "404 - Page Not Found | Asia Night Life",
      robots: { index: false, follow: true },
    };
  }

  const v = await resolveVenueBySlug(venueSlug);
  if (!v) {
    return {
      title: "404 - Venue Not Found | Asia Night Life",
      robots: { index: false, follow: true },
    };
  }

  const availableLocales = getAvailableVenueLocales(v.description_i18n);
  const locDesc = getLocalizedVenueDescription(v, locale);
  const seo = venueSEOForLocale(locale, {
    name: v.name,
    category: v.category,
    cityName: city.name,
    country: v.country,
    price: v.price,
    description: locDesc.isLocalized ? locDesc.text : null,
  });

  const path = `/${slug}/${v.pathSlug}`;
  return generatePageMetadata({
    locale,
    path,
    availableLocales,
    title: seo.title,
    description: seo.description,
    keywords: seo.keywords,
    openGraph: {
      title: seo.title,
      description: seo.description,
      type: "website",
      images: [`${SITE_URL}/api/og?title=${encodeURIComponent(v.name)}&subtitle=${encodeURIComponent(`${v.category} in ${city.name}, ${v.country}`)}&badge=${encodeURIComponent(city.name)}`],
    },
  });
}

export default async function CityVenuePage({ params }: Props) {
  const { slug, venueSlug, locale } = await params;
  setRequestLocale(locale);

  const city = getCityByCode(slug);
  if (!city) notFound();

  const v = await resolveVenueBySlug(venueSlug);
  if (!v) notFound();

  const venueRecord = await resolveVenueRecordBySlug(venueSlug);
  if (!venueRecord) notFound();

  const canonicalPath = getVenueUrl({
    slug: v.pathSlug,
    name: v.name,
    country: v.country,
    address: v.address ?? "",
  });
  const expectedPath = `/${slug}/${v.pathSlug}`;
  if (canonicalPath !== expectedPath) {
    permanentRedirect(buildLocalePath(locale, canonicalPath));
  }

  const availableLocales = getAvailableVenueLocales(v.description_i18n);
  const locDesc = getLocalizedVenueDescription(v, locale);
  const effectiveLocale = availableLocales.includes(locale) ? locale : "en";
  const venueUrl = buildLocaleUrl(effectiveLocale, canonicalPath);
  const homeUrl = buildLocaleUrl(locale, "");

  const [reviews, relatedVenues] = await Promise.all([
    fetchPublishedVenueReviews(v.pathSlug),
    fetchRelatedVenuesServer({
      currentVenueId: String(venueRecord.id),
      country: v.country,
      cityFilterKey: city.filterKey,
      category: v.category,
      limit: 6,
    }),
  ]);

  const venueLd = buildVenueJsonLd({
    venue: v,
    cityName: city.name,
    venueUrl,
    locale: effectiveLocale,
    descriptionOverride: locDesc.text,
    reviews,
  });

  const country = getCountryById(v.country);

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: homeUrl },
      {
        "@type": "ListItem",
        position: 2,
        name: "Countries",
        item: `${SITE_URL}/#country-selector`,
      },
      ...(country
        ? [
            {
              "@type": "ListItem" as const,
              position: 3,
              name: country.name,
              item: buildLocaleUrl(locale, getCountryHref(country.slug)),
            },
            {
              "@type": "ListItem" as const,
              position: 4,
              name: v.name,
              item: venueUrl,
            },
          ]
        : [
            {
              "@type": "ListItem" as const,
              position: 3,
              name: v.name,
              item: venueUrl,
            },
          ]),
    ],
  };

  const faqItems = buildVenueFaqItems(v, city.name, locale);
  const faqLd = buildVenueFaqJsonLd(v, city.name, locale);

  return (
    <>
      <VenueDetailClient
        id={venueSlug}
        cityCode={slug}
        initialVenue={{ ...venueRecord, description: locDesc.text }}
        initialRelatedVenues={relatedVenues}
        faqItems={faqItems}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(venueLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }}
      />
    </>
  );
}
