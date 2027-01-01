import { notFound } from "next/navigation";
import { TripDetailClient } from "@/components/trips/TripDetailClient";
import { TRAVEL_SLUGS, getTravelPackageBySlug } from "@/lib/travel-packages";
import { staticParamsForSlugs } from "@/lib/i18n-static-params";
import { setRequestLocale } from "next-intl/server";
import { buildLocaleUrl, generatePageMetadata, localeToLanguage } from "@/lib/seo";
import { getLocalizedTripOverride, getTripAvailableLocales } from "@/lib/trips-i18n";
import type { Metadata } from "next";

type Props = { params: Promise<{ slug: string; locale: string }> };

export function generateStaticParams() {
  return staticParamsForSlugs(TRAVEL_SLUGS);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, locale } = await params;
  const pkg = getTravelPackageBySlug(slug);
  if (!pkg) return { title: "Not Found" };

  const availableLocales = getTripAvailableLocales(slug);
  const override = getLocalizedTripOverride(slug, locale);
  const titleText = override?.title ?? pkg.title;
  const descText = override?.description ?? pkg.description;
  const keywordsList = override?.keywords?.length ? override.keywords : pkg.keywords;

  return generatePageMetadata({
    locale,
    path: `/trips/${slug}`,
    availableLocales,
    title: titleText.length > 48 ? titleText : `${titleText} | Asia Night Life`,
    description: descText,
    keywords: keywordsList.join(", "),
    openGraph: { title: titleText, description: descText, type: "article" },
  });
}

export default async function TripPage({ params }: Props) {
  const { slug, locale } = await params;
  setRequestLocale(locale);
  const basePkg = getTravelPackageBySlug(slug);
  if (!basePkg) notFound();

  const availableLocales = getTripAvailableLocales(slug);
  const override = getLocalizedTripOverride(slug, locale);
  const effectiveLocale = availableLocales.includes(locale) ? locale : "en";
  const pkg = override
    ? {
        ...basePkg,
        title: override.title,
        description: override.description,
        keywords: override.keywords?.length ? override.keywords : basePkg.keywords,
        duration: override.duration || basePkg.duration,
        highlights: override.highlights?.length ? override.highlights : basePkg.highlights,
        content: override.content,
      }
    : basePkg;
  const canonicalUrl = buildLocaleUrl(effectiveLocale, `/trips/${slug}`);

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: buildLocaleUrl(locale, "") },
      { "@type": "ListItem", position: 2, name: "Trips", item: buildLocaleUrl(locale, "/trips") },
      { "@type": "ListItem", position: 3, name: pkg.title, item: buildLocaleUrl(locale, `/trips/${slug}`) },
    ],
  };

  const articleLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    inLanguage: localeToLanguage[effectiveLocale] || "en",
    mainEntityOfPage: { "@type": "WebPage", "@id": canonicalUrl },
    headline: pkg.title,
    description: pkg.description,
    datePublished: "2026-01-01",
    dateModified: "2026-12-31",
    author: { "@type": "Organization", name: "Asia Night Life", url: "https://asianightlife.sg" },
    publisher: { "@type": "Organization", name: "Asia Night Life" },
  };

  return (
    <>
      <TripDetailClient pkg={pkg} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
    </>
  );
}
