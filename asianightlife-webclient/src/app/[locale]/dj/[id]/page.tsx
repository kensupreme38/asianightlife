import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import DJDetailClient from "@/components/dj/DJDetailClient";
import { buildLocaleUrl, generatePageMetadata, SITE_URL } from "@/lib/seo";
import { fetchActiveDJs, fetchDJById } from "@/lib/dj-server";

export const revalidate = 300;

export async function generateStaticParams() {
  try {
    const djs = await fetchActiveDJs();
    return djs.map((dj) => ({ locale: "en", id: String(dj.id) }));
  } catch {
    return [];
  }
}

interface DJDetailPageProps {
  params: Promise<{ id: string; locale: string }>;
}

export async function generateMetadata({
  params,
}: DJDetailPageProps): Promise<Metadata> {
  const { id, locale } = await params;
  const dj = await fetchDJById(id);

  if (!dj) {
    return {
      title: "404 - DJ Not Found | Asia Night Life",
      robots: { index: false, follow: true },
    };
  }

  const title = `${dj.name} – DJ Profile${dj.country ? ` (${dj.country})` : ""} | Asia Night Life`;
  const description =
    dj.bio?.trim() ||
    `Discover ${dj.name}'s DJ profile${dj.country ? ` from ${dj.country}` : ""}${
      dj.genres.length > 0 ? ` specializing in ${dj.genres.join(", ")}` : ""
    }. View rankings and vote on Asia Night Life.`;

  return generatePageMetadata({
    locale,
    path: `/dj/${dj.id}`,
    title,
    description: description.slice(0, 160),
    openGraph: {
      title,
      description: description.slice(0, 160),
      images: [`${SITE_URL}/api/og?title=${encodeURIComponent(dj.name)}&subtitle=${encodeURIComponent(dj.genres.length > 0 ? `DJ • ${dj.genres.join(", ")}` : "Verified DJ Profile on Asia Night Life")}&badge=${encodeURIComponent(dj.country || "DJ Profile")}`],
      type: "profile",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: description.slice(0, 160),
      images: [`${SITE_URL}/api/og?title=${encodeURIComponent(dj.name)}&subtitle=${encodeURIComponent(dj.genres.length > 0 ? `DJ • ${dj.genres.join(", ")}` : "Verified DJ Profile on Asia Night Life")}&badge=${encodeURIComponent(dj.country || "DJ Profile")}`],
    },
  });
}

export default async function DJDetailPage({ params }: DJDetailPageProps) {
  const { id, locale } = await params;
  setRequestLocale(locale);

  const dj = await fetchDJById(id);
  if (!dj) {
    notFound();
  }

  const djUrl = buildLocaleUrl(locale, `/dj/${dj.id}`);
  const djsUrl = buildLocaleUrl(locale, "/dj");
  const homeUrl = buildLocaleUrl(locale, "");

  const personLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: dj.name,
    image: dj.image_url || undefined,
    description: dj.bio || undefined,
    url: djUrl,
    jobTitle: "DJ",
    ...(dj.country ? { nationality: dj.country } : {}),
    ...(dj.genres.length > 0 ? { knowsAbout: dj.genres } : {}),
    worksFor: {
      "@type": "Organization",
      name: "Asia Night Life",
    },
  };

  const breadcrumbsLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: homeUrl },
      { "@type": "ListItem", position: 2, name: "DJs", item: djsUrl },
      { "@type": "ListItem", position: 3, name: dj.name, item: djUrl },
    ],
  };

  return (
    <>
      <DJDetailClient id={id} initialDJ={dj} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbsLd) }}
      />
    </>
  );
}
