import { GuidesIndexClient } from "@/components/guides/GuidesIndexClient";
import { generatePageMetadata } from "@/lib/seo";
import { getStaticPageSEO } from "@/lib/seo-i18n/static-pages";
import type { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const seo = getStaticPageSEO("guides", locale);
  return generatePageMetadata({
    locale,
    path: "/guides",
    title: seo.title,
    description: seo.description,
    keywords: seo.keywords,
  });
}

export default function GuidesPage() {
  return <GuidesIndexClient />;
}
