import { toAbsoluteMediaUrl } from "@/lib/media/store";
import HomeClient from "@/components/home/HomeClient";
import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { buildLocaleUrl, generatePageMetadata, SITE_URL } from "@/lib/seo";
import { detectCityFromVenue } from "@/lib/cities";
import { fetchVenuesPage, fetchVenueCountsSummary } from "@/lib/venues-server-list";
import { schemaTypeForCategory } from "@/lib/venue-schema";
import { getVenueUrl } from "@/lib/venue-url";

export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  const titles: Record<string, string> = {
    en: "Singapore & Asia Nightlife Booking | Asia Night Life",
    vi: "Đặt Bàn KTV & Club Singapore, Việt Nam | Asia Night Life",
    zh: "新加坡越南KTV夜店预订平台 | Asia Night Life",
    id: "Booking KTV & Klub Singapura & Asia | Asia Night Life",
    ja: "シンガポール・アジアKTV＆クラブ予約 | Asia Night Life",
    ko: "싱가포르·아시아 KTV·클럽 예약 | Asia Night Life",
    ru: "Бронирование KTV и клубов в Азии | Asia Night Life",
    th: "จอง KTV และคลับสิงคโปร์-เอเชีย | Asia Night Life",
  };

  const descriptions: Record<string, string> = {
    en: "Book verified KTVs, clubs and VIP lounges in Singapore, Vietnam, Thailand & Malaysia. Clarke Quay, Saigon District 1, Bangkok. 24/7 WhatsApp concierge.",
    vi: "Đặt KTV, Club, Live House tại Singapore, Sài Gòn, Hà Nội, Thái Lan & Malaysia. Clarke Quay, Quận 1. Concierge WhatsApp 24/7 tiếng Việt.",
    zh: "预订新加坡、越南、泰国、马来西亚KTV、俱乐部和VIP包厢。克拉码头、胡志明市第一郡。WhatsApp礼宾24/7。",
    id: "Pesan KTV, klub, VIP lounge terverifikasi di Singapura, Vietnam, Thailand & Malaysia. WhatsApp 24/7.",
    ja: "シンガポール、ベトナム、タイ、マレーシアのKTV、クラブ、VIPラウンジを予約。WhatsApp 24時間。",
    ko: "싱가포르, 베트남, 태국, 말레이시아 KTV·클럽·VIP 라운지 예약. WhatsApp 24/7.",
    ru: "Бронируйте KTV и клубы в Сингапуре, Вьетнаме, Таиланде и Малайзии. WhatsApp 24/7.",
    th: "จอง KTV คลับ VIP ในสิงคโปร์ เวียดนาม ไทย มาเลเซีย ผ่าน WhatsApp 24/7",
  };

  const keywordsByLocale: Record<string, string> = {
    en: "singapore nightlife booking, vietnam ktv, saigon nightlife, book ktv singapore, clarke quay clubs",
    vi: "đặt bàn singapore, ktv sài gòn, ăn chơi singapore, quán bar singapore, đặt club việt nam",
    zh: "新加坡夜生活预订, 越南KTV, 西贡夜生活, 新加坡KTV, 克拉码头",
    th: "จอง ktv สิงคโปร์, ไนท์ไลฟ์เวียดนาม, คลับสิงคโปร์",
    id: "booking ktv singapura, nightlife vietnam, klub singapura",
    ja: "シンガポール KTV 予約, ベトナム ナイトライフ, サイゴン",
    ko: "싱가포르 KTV 예약, 베트남 나이트라이프, 사이공",
    ru: "бронирование сингапур, ktv вьетнам, nightlife сайгон",
  };

  return generatePageMetadata({
    locale,
    path: "",
    title: titles[locale] || titles.en,
    description: descriptions[locale] || descriptions.en,
    keywords: keywordsByLocale[locale] || keywordsByLocale.en,
    openGraph: {
      title: titles[locale] || titles.en,
      description: descriptions[locale] || descriptions.en,
      type: "website",
    },
  });
}

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [{ venues, total }, countsSummary] = await Promise.all([
    fetchVenuesPage({ page: 1, pageSize: 12 }),
    fetchVenueCountsSummary(),
  ]);

  const websiteLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Asia Night Life",
    url: SITE_URL,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  } as const;

  const itemListLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Featured Nightlife Venues — Asia Night Life",
    description: "Verified KTVs, nightclubs, live houses and VIP lounges across Southeast Asia",
    numberOfItems: venues.length,
    itemListElement: venues.map((venue, index) => {
      const venuePath = getVenueUrl({
        slug: venue.slug,
        name: venue.name,
        country: venue.country,
        address: venue.address,
      });
      const venueUrl = buildLocaleUrl(locale, venuePath);
      return {
        "@type": "ListItem",
        position: index + 1,
        url: venueUrl,
        name: venue.name,
        item: {
          "@type": schemaTypeForCategory(venue.category),
          name: venue.name,
          url: venueUrl,
          image: toAbsoluteMediaUrl(venue.main_image_url),
          ...(venue.address
            ? {
                address: {
                  "@type": "PostalAddress",
                  streetAddress: venue.address,
                  addressLocality: detectCityFromVenue(venue.country ?? "", venue.address)?.name,
                  addressCountry: venue.country,
                },
              }
            : {}),
        },
      };
    }),
  };

  return (
    <>
      <HomeClient
        initialVenues={venues}
        initialTotal={total}
        initialPage={1}
        initialCountryCounts={countsSummary.byCountry}
        initialCityCounts={countsSummary.byCitySlug}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteLd) }}
      />
      {venues.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListLd) }}
        />
      )}
    </>
  );
}
