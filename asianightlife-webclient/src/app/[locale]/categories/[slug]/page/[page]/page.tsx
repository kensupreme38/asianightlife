import { notFound, permanentRedirect } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import { CategoryLandingClient } from "@/components/browse/CategoryLandingClient";
import { getCategoryBySlug } from "@/lib/categories";
import { buildLocalePath, generatePageMetadata } from "@/lib/seo";
import { generateCategorySEOContent } from "@/lib/seo-content";
import { localizeCategory } from "@/lib/seo-i18n";
import { fetchVenuesPage } from "@/lib/venues-server-list";

export const revalidate = 300;

export async function generateStaticParams() {
  return [{ locale: "en", slug: "ktv", page: "2" }];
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
  const category = getCategoryBySlug(slug);
  const page = parsePage(rawPage);
  if (!category || !page || page < 2) {
    return { title: "404 - Page Not Found | Asia Night Life", robots: { index: false, follow: true } };
  }

  const seo = generateCategorySEOContent(category, locale);
  return generatePageMetadata({
    locale,
    path: `/categories/${slug}/page/${page}`,
    title: `${category.name} Venues – Page ${page} | Asia Night Life`,
    description: seo.description,
    keywords: seo.keywords.join(", "),
    openGraph: { title: `${category.name} Venues – Page ${page}`, description: seo.description, type: "website" },
  });
}

export default async function CategoryPaginatedPage({ params }: Props) {
  const { slug, page: rawPage, locale } = await params;
  setRequestLocale(locale);

  const category = getCategoryBySlug(slug);
  const page = parsePage(rawPage);
  if (!category || !page) notFound();
  if (page === 1) permanentRedirect(buildLocalePath(locale, `/categories/${slug}`));

  const { venues, total } = await fetchVenuesPage({
    category: category.id,
    page,
    pageSize: 12,
  });
  if (venues.length === 0) notFound();

  const localizedCategory = localizeCategory(category, locale);
  return (
    <CategoryLandingClient
      category={localizedCategory}
      initialVenues={venues}
      initialTotal={total}
      initialPage={page}
    />
  );
}
