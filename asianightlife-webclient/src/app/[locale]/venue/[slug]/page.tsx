import { notFound, permanentRedirect } from "next/navigation";
import type { Metadata } from "next";
import { resolveVenueBySlug } from "@/lib/venue-server";
import { getVenueUrl } from "@/lib/venue-url";
import { privatePageRobots, generateHreflangAlternates } from "@/lib/seo";
import { venueSEOForLocale } from "@/lib/seo-i18n";

type VenueDetailPageProps = {
  params: Promise<{ slug: string; locale: string }>;
};

export default async function VenueDetailPage({ params }: VenueDetailPageProps) {
  const { slug } = await params;
  const v = await resolveVenueBySlug(slug);
  if (!v) {
    notFound();
  }

  permanentRedirect(
    getVenueUrl({
      slug: v.pathSlug,
      name: v.name,
      country: v.country,
      address: v.address ?? "",
    })
  );
}

export async function generateMetadata({ params }: VenueDetailPageProps): Promise<Metadata> {
  const { slug, locale } = await params;
  const v = await resolveVenueBySlug(slug);
  if (!v) {
    return { title: "Venue not found", robots: privatePageRobots };
  }

  const canonicalPath = getVenueUrl({
    slug: v.pathSlug,
    name: v.name,
    country: v.country,
    address: v.address ?? "",
  });

  const seo = venueSEOForLocale(locale, {
    name: v.name,
    category: v.category,
    cityName: v.country,
    country: v.country,
    price: v.price,
    description: v.description,
  });

  return {
    title: seo.title,
    description: seo.description,
    alternates: generateHreflangAlternates(canonicalPath),
    openGraph: { title: seo.title, description: seo.description, url: canonicalPath, type: "website" },
  };
}
