import { notFound, permanentRedirect } from "next/navigation";
import VenueDetailClient from "@/components/venue/VenueDetailClient";
import { getCityByCode } from "@/lib/cities";
import { getCountryById } from "@/lib/countries";
import {
  resolveVenueBySlug,
  resolveVenueRecordBySlug,
  fetchPublishedVenueReviews,
} from "@/lib/venue-server";
import { getVenueUrl } from "@/lib/venue-url";
import { generatePageMetadata, privatePageRobots, SITE_URL } from "@/lib/seo";
import { venueSEOForLocale } from "@/lib/seo-i18n";
import { buildVenueJsonLd, buildVenueFaqJsonLd } from "@/lib/venue-schema";
import type { Metadata } from "next";

type Props = {
  params: Promise<{ slug: string; venueSlug: string; locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, venueSlug, locale } = await params;
  const city = getCityByCode(slug);
  if (!city) return { title: "Not Found" };

  const v = await resolveVenueBySlug(venueSlug);
  if (!v) return { title: "Venue not found", robots: privatePageRobots };

  const seo = venueSEOForLocale(locale, {
    name: v.name,
    category: v.category,
    cityName: city.name,
    country: v.country,
    price: v.price,
    description: v.description,
  });

  const path = `/${slug}/${v.pathSlug}`;
  return generatePageMetadata({
    locale,
    path,
    title: seo.title,
    description: seo.description,
    keywords: seo.keywords,
    openGraph: {
      title: seo.title,
      description: seo.description,
      type: "website",
      images: v.main_image_url ? [v.main_image_url] : [],
    },
  });
}

export default async function CityVenuePage({ params }: Props) {
  const { slug, venueSlug, locale } = await params;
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
    permanentRedirect(canonicalPath);
  }

  const baseUrl = SITE_URL;
  const venueUrl = `${baseUrl}${canonicalPath}`;
  const reviews = await fetchPublishedVenueReviews(v.pathSlug);

  const venueLd = buildVenueJsonLd({
    venue: v,
    cityName: city.name,
    venueUrl,
    reviews,
  });

  const country = getCountryById(v.country);

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: baseUrl },
      {
        "@type": "ListItem",
        position: 2,
        name: "Countries",
        item: `${baseUrl}/#country-selector`,
      },
      ...(country
        ? [
            {
              "@type": "ListItem" as const,
              position: 3,
              name: country.name,
              item: `${baseUrl}/countries/${country.slug}`,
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

  const faqLd = buildVenueFaqJsonLd(v, city.name, locale);

  return (
    <>
      <VenueDetailClient id={venueSlug} cityCode={slug} initialVenue={venueRecord} />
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
