import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { CountryLandingClient } from "@/components/browse/CountryLandingClient";
import { COUNTRY_SLUGS, getCountryBySlug } from "@/lib/countries";
import { staticParamsForSlugs } from "@/lib/i18n-static-params";
import { buildLocaleUrl, generatePageMetadata, SITE_URL } from "@/lib/seo";
import { generateCountrySEOContent } from "@/lib/seo-content";
import { localizeCountry } from "@/lib/seo-i18n";
import { fetchVenuesPage, fetchVenueCountsSummary } from "@/lib/venues-server-list";
import type { Metadata } from "next";

export const revalidate = 300;

type Props = {
  params: Promise<{ slug: string; locale: string }>;
};

export function generateStaticParams() {
  return staticParamsForSlugs(COUNTRY_SLUGS);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, locale } = await params;
  const country = getCountryBySlug(slug);
  if (!country) {
    return {
      title: "404 - Page Not Found | Asia Night Life",
      robots: { index: false, follow: true },
    };
  }

  const { total } = await fetchVenuesPage({ country: country.id, page: 1, pageSize: 1 });
  const isComingSoon = total === 0;
  const seo = generateCountrySEOContent(country, locale);

  // Consolidate /countries/singapore duplicate to primary /singapore-nightlife page
  const canonicalBarePath = slug === "singapore" ? "/singapore-nightlife" : undefined;

  return generatePageMetadata({
    locale,
    path: `/countries/${slug}`,
    canonicalBarePath,
    title: seo.title,
    description: seo.description,
    keywords: seo.keywords.join(", "),
    ...(isComingSoon ? { robots: { index: false, follow: true } } : {}),
    openGraph: { title: seo.title, description: seo.description, type: "website" },
  });
}

export default async function CountryLandingPage({ params }: Props) {
  const { slug, locale } = await params;
  setRequestLocale(locale);

  const country = getCountryBySlug(slug);
  if (!country) notFound();

  const localizedCountry = localizeCountry(country, locale);
  const seo = generateCountrySEOContent(country, locale);
  const pageUrl = buildLocaleUrl(locale, `/countries/${slug}`);
  const homeUrl = buildLocaleUrl(locale, "");

  const [{ venues, total }, countsSummary] = await Promise.all([
    fetchVenuesPage({
      country: country.id,
      page: 1,
      pageSize: 12,
    }),
    fetchVenueCountsSummary(),
  ]);

  const collectionLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: seo.heading,
    description: seo.description,
    url: pageUrl,
    about: {
      "@type": "Country",
      name: country.name,
    },
  };

  const faqLd = localizedCountry.faqs.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: localizedCountry.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: { "@type": "Answer", text: faq.answer },
        })),
      }
    : null;

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: homeUrl },
      { "@type": "ListItem", position: 2, name: "Countries", item: `${SITE_URL}/#country-selector` },
      { "@type": "ListItem", position: 3, name: localizedCountry.heroTitle, item: pageUrl },
    ],
  };

  return (
    <>
      <CountryLandingClient
        country={localizedCountry}
        initialVenues={venues}
        initialTotal={total}
        initialPage={1}
        initialCountryCounts={countsSummary.byCountry}
        initialCityCounts={countsSummary.byCitySlug}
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
