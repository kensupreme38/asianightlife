import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { CityLandingClient } from "@/components/city/CityLandingClient";
import { CITY_SLUGS, getCityBySlug } from "@/lib/cities";
import { getCountryById, getCountryHref } from "@/lib/countries";
import { staticParamsForSlugs } from "@/lib/i18n-static-params";
import { buildLocaleUrl, generatePageMetadata, SITE_URL } from "@/lib/seo";
import { generateCitySEOContent } from "@/lib/seo-content";
import { localizeCity } from "@/lib/seo-i18n";
import { fetchVenuesPage } from "@/lib/venues-server-list";
import type { Metadata } from "next";

export const revalidate = 300;

type Props = {
  params: Promise<{ slug: string; locale: string }>;
};

export function generateStaticParams() {
  return staticParamsForSlugs(CITY_SLUGS);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, locale } = await params;
  const city = getCityBySlug(slug);
  if (!city) {
    return {
      title: "404 - Page Not Found | Asia Night Life",
      robots: { index: false, follow: true },
    };
  }

  const { total } = await fetchVenuesPage({
    country: city.country,
    city: city.filterKey,
    page: 1,
    pageSize: 1,
  });
  const isComingSoon = total === 0;
  const seo = generateCitySEOContent(city, locale);
  return generatePageMetadata({
    locale,
    path: `/${slug}`,
    title: seo.title,
    description: seo.description,
    keywords: seo.keywords.join(", "),
    ...(isComingSoon ? { robots: { index: false, follow: true } } : {}),
    openGraph: { title: seo.title, description: seo.description, type: "website" },
  });
}

export default async function CityLandingPage({ params }: Props) {
  const { slug, locale } = await params;
  setRequestLocale(locale);

  const city = getCityBySlug(slug);
  if (!city) notFound();

  const localizedCity = localizeCity(city, locale);
  const seo = generateCitySEOContent(city, locale);
  const pageUrl = buildLocaleUrl(locale, `/${slug}`);
  const homeUrl = buildLocaleUrl(locale, "");

  const { venues, total } = await fetchVenuesPage({
    country: city.country,
    city: city.filterKey,
    page: 1,
    pageSize: 12,
  });

  const collectionLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: seo.heading,
    description: seo.description,
    url: pageUrl,
    about: {
      "@type": "Place",
      name: city.name,
      address: { "@type": "PostalAddress", addressCountry: city.country },
    },
  };

  const faqLd = localizedCity.faqs.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: localizedCity.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: { "@type": "Answer", text: faq.answer },
        })),
      }
    : null;

  const country = getCountryById(city.country);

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
      ...(country && getCountryHref(country.slug) !== `/${slug}`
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
              name: localizedCity.heroTitle,
              item: pageUrl,
            },
          ]
        : [
            {
              "@type": "ListItem" as const,
              position: 3,
              name: localizedCity.heroTitle,
              item: pageUrl,
            },
          ]),
    ],
  };

  return (
    <>
      <CityLandingClient
        city={localizedCity}
        initialVenues={venues}
        initialTotal={total}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      {faqLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }}
        />
      )}
    </>
  );
}
