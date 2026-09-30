import { Suspense } from 'react';
import HomeClient from '@/components/home/HomeClient';
import Loading from './loading';
import { Metadata } from 'next';
import { generatePageMetadata, SITE_URL } from '@/lib/seo';
import { createVenuesReader } from "@/utils/supabase/venues-reader";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  
  const titles: Record<string, string> = {
    en: "Book Singapore & Vietnam Nightlife | Asia's #1 Platform | Asia Night Life",
    vi: "Đặt Chỗ Ăn Chơi Singapore & Việt Nam | Nền Tảng #1 Châu Á | Asia Night Life",
    zh: "预订新加坡越南夜生活 | 亚洲第一预订平台 | Asia Night Life",
    id: "Pesan Nightlife Singapura & Vietnam #1 Asia | Asia Night Life",
    ja: "シンガポール・ベトナム予約 | アジアNo.1ナイトライフ | Asia Night Life",
    ko: "싱가포르·베트남 나이트라이프 예약 | 아시아 1위 | Asia Night Life",
    ru: "Бронирование Сингапур и Вьетнам | Платформа №1 в Азии | Asia Night Life",
    th: "จองไนท์ไลฟ์สิงคโปร์และเวียดนาม | แพลตฟอร์มอันดับ 1 | Asia Night Life",
  };

  const descriptions: Record<string, string> = {
    en: "Book verified KTVs, clubs and VIP lounges in Singapore, Vietnam, Thailand & Malaysia. Clarke Quay, Saigon District 1, Bangkok. WhatsApp concierge 24/7.",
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

export default async function Page() {
  const supabase = await createVenuesReader();
  const { data: venues } = await supabase
    .from("venues")
    .select("name, address")
    .eq("status", "active")
    .limit(10);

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
    name: "Nightlife Venues — Asia Night Life",
    description: "Verified KTVs, clubs and VIP lounges across Southeast Asia",
    numberOfItems: venues?.length || 0,
    itemListElement: (venues || []).map((venue, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: venue.name,
      item: {
        "@type": "NightClub",
        name: venue.name,
        address: venue.address,
      },
    })),
  } as const;

  return (
    <>
      <Suspense fallback={<Loading />}>
        <HomeClient />
      </Suspense>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListLd) }}
      />
    </>
  );
}
