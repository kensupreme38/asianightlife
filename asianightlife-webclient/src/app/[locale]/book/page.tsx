import { BookingFunnelClient } from "@/components/book/BookingFunnelClient";
import { generatePageMetadata } from "@/lib/seo";
import { getStaticPageSEO } from "@/lib/seo-i18n/static-pages";
import type { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const seo = getStaticPageSEO("book", locale);
  return generatePageMetadata({
    locale,
    path: "/book",
    title: seo.title,
    description: seo.description,
    keywords: seo.keywords,
  });
}

export default function BookPage() {
  return <BookingFunnelClient />;
}
