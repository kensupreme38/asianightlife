import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { CategoryLandingClient } from "@/components/browse/CategoryLandingClient";
import { CATEGORY_SLUGS, getCategoryBySlug } from "@/lib/categories";
import { staticParamsForSlugs } from "@/lib/i18n-static-params";
import { buildLocaleUrl, generatePageMetadata, SITE_URL } from "@/lib/seo";
import { generateCategorySEOContent } from "@/lib/seo-content";
import { localizeCategory } from "@/lib/seo-i18n";
import { fetchVenuesPage } from "@/lib/venues-server-list";
import type { Metadata } from "next";

export const revalidate = 300;

type Props = {
  params: Promise<{ slug: string; locale: string }>;
};

export function generateStaticParams() {
  return staticParamsForSlugs(CATEGORY_SLUGS);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, locale } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) {
    return {
      title: "404 - Page Not Found | Asia Night Life",
      robots: { index: false, follow: true },
    };
  }

  const seo = generateCategorySEOContent(category, locale);
  return generatePageMetadata({
    locale,
    path: `/categories/${slug}`,
    title: seo.title,
    description: seo.description,
    keywords: seo.keywords.join(", "),
    openGraph: { title: seo.title, description: seo.description, type: "website" },
  });
}

export default async function CategoryLandingPage({ params }: Props) {
  const { slug, locale } = await params;
  setRequestLocale(locale);

  const category = getCategoryBySlug(slug);
  if (!category) notFound();

  const localizedCategory = localizeCategory(category, locale);
  const seo = generateCategorySEOContent(category, locale);
  const pageUrl = buildLocaleUrl(locale, `/categories/${slug}`);
  const homeUrl = buildLocaleUrl(locale, "");

  const { venues, total } = await fetchVenuesPage({
    category: category.id,
    page: 1,
    pageSize: 12,
  });

  const collectionLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: seo.heading,
    description: seo.description,
    url: pageUrl,
  };

  const faqLd = localizedCategory.faqs.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: localizedCategory.faqs.map((faq) => ({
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
      { "@type": "ListItem", position: 2, name: "Entertainment", item: `${SITE_URL}/#country-selector` },
      { "@type": "ListItem", position: 3, name: localizedCategory.heroTitle, item: pageUrl },
    ],
  };

  return (
    <>
      <CategoryLandingClient
        category={localizedCategory}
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
