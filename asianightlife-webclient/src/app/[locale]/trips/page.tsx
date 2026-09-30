import { TripsIndexClient } from "@/components/trips/TripsIndexClient";
import { generatePageMetadata } from "@/lib/seo";
import { getStaticPageSEO } from "@/lib/seo-i18n/static-pages";
import type { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const seo = getStaticPageSEO("trips", locale);
  return generatePageMetadata({
    locale,
    path: "/trips",
    title: seo.title,
    description: seo.description,
    keywords: seo.keywords,
  });
}

export default function TripsPage() {
  return <TripsIndexClient />;
}
