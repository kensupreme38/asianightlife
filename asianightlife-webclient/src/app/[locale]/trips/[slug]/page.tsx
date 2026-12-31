import { notFound } from "next/navigation";
import { TripDetailClient } from "@/components/trips/TripDetailClient";
import { TRAVEL_SLUGS, getTravelPackageBySlug } from "@/lib/travel-packages";
import { staticParamsForSlugs } from "@/lib/i18n-static-params";
import { setRequestLocale } from "next-intl/server";
import { buildLocaleUrl, generatePageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

type Props = { params: Promise<{ slug: string; locale: string }> };

export function generateStaticParams() {
  return staticParamsForSlugs(TRAVEL_SLUGS);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, locale } = await params;
  const pkg = getTravelPackageBySlug(slug);
  if (!pkg) return { title: "Not Found" };

  return generatePageMetadata({
    locale,
    path: `/trips/${slug}`,
    englishOnlyContent: true,
    title: pkg.title.length > 48 ? pkg.title : `${pkg.title} | Asia Night Life`,
    description: pkg.description,
    keywords: pkg.keywords.join(", "),
    openGraph: { title: pkg.title, description: pkg.description, type: "article" },
  });
}

export default async function TripPage({ params }: Props) {
  const { slug, locale } = await params;
  setRequestLocale(locale);
  const pkg = getTravelPackageBySlug(slug);
  if (!pkg) notFound();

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
