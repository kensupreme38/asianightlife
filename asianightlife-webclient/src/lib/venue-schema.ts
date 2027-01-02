import { toAbsoluteMediaUrl } from "@/lib/media/store";
import type { VenueMeta } from "./venue-server";
import { localeToLanguage } from "./seo";
import { normalizeOpeningHours } from "./opening-hours";

export { normalizeOpeningHours };

export type VenueReviewRow = {
  author: string;
  rating: number;
  review_text: string;
  review_date?: string | null;
};

export type VenueFaqItem = {
  question: string;
  answer: string;
};

const CATEGORY_SCHEMA_TYPES: Record<string, string> = {
  KTV: "NightClub",
  "Nightclub / clubbing": "NightClub",
  "Live house / Beer club": "MusicVenue",
  Pub: "BarOrPub",
  "Lounge / Speakeasy bar": "BarOrPub",
  "Sky Bar": "BarOrPub",
  Hotel: "Hotel",
  Restaurants: "Restaurant",
  Breakfast: "Restaurant",
  Supper: "Restaurant",
  "Night Market": "TouristAttraction",
  Spa: "DaySpa",
  Massage: "DaySpa",
};

export function schemaTypeForCategory(category: string): string {
  return CATEGORY_SCHEMA_TYPES[category] ?? "LocalBusiness";
}

/** Returns true only when price contains an actual indicative amount rather than "Contact for pricing" / TBD. */
export function hasIndicativePrice(price?: string | null): boolean {
  if (!price) return false;
  const trimmed = price.trim();
  if (!trimmed) return false;
  if (/contact|tbd|vary|varies|n\/a|ask|inquire|enquire|check|request|upon/i.test(trimmed)) {
    return false;
  }
  return /\d/.test(trimmed);
}

/** Cleanly strip markdown and truncate at sentence or word boundary (never mid-word). */
export function cleanTruncate(raw: string | null | undefined, maxLen = 300): string {
  if (!raw) return "";
  const cleaned = raw
    .replace(/[#*_\x60>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (cleaned.length <= maxLen) return cleaned;

  const slice = cleaned.slice(0, maxLen);
  const lastSentence = Math.max(
    slice.lastIndexOf(". "),
    slice.lastIndexOf("! "),
    slice.lastIndexOf("? "),
    slice.lastIndexOf("。")
  );
  if (lastSentence >= Math.floor(maxLen * 0.6)) {
    return slice.slice(0, lastSentence + 1).trim();
  }

  const lastSpace = slice.lastIndexOf(" ");
  if (lastSpace > 0) {
    return `${slice.slice(0, lastSpace).replace(/[,;:\-–—]+$/, "").trim()}…`;
  }
  return `${slice.trim()}…`;
}

export function buildVenueJsonLd({
  venue,
  cityName,
  venueUrl,
  locale = "en",
  descriptionOverride,
  reviews = [],
}: {
  venue: VenueMeta;
  cityName: string;
  venueUrl: string;
  locale?: string;
  descriptionOverride?: string | null;
  reviews?: VenueReviewRow[];
}): Record<string, unknown> {
  const schemaType = schemaTypeForCategory(venue.category);
  const openingHours = normalizeOpeningHours(venue.hours);

  const ld: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": schemaType,
    inLanguage: localeToLanguage[locale] || "en",
    name: venue.name,
    description:
      cleanTruncate(descriptionOverride ?? venue.description, 400) ||
      `${venue.name} - ${venue.category} in ${cityName}`,
    image: toAbsoluteMediaUrl(venue.main_image_url),
    logo: toAbsoluteMediaUrl(venue.logo_url),
    address: {
      "@type": "PostalAddress",
      streetAddress: venue.address,
      addressLocality: cityName,
      addressCountry: venue.country,
    },
    telephone: venue.phone || undefined,
    priceRange: hasIndicativePrice(venue.price) ? venue.price : undefined,
    url: venueUrl,
  };

  if (openingHours) {
    ld.openingHours = openingHours;
  }

  const publishedReviews = reviews.filter((r) => r.rating >= 1 && r.rating <= 5);
  if (publishedReviews.length > 0) {
    const avg =
      publishedReviews.reduce((sum, r) => sum + r.rating, 0) / publishedReviews.length;
    ld.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: Number(avg.toFixed(1)),
      reviewCount: publishedReviews.length,
      bestRating: 5,
      worstRating: 1,
    };
    ld.review = publishedReviews.slice(0, 5).map((r) => ({
      "@type": "Review",
      author: { "@type": "Person", name: r.author },
      reviewRating: {
        "@type": "Rating",
        ratingValue: r.rating,
        bestRating: 5,
        worstRating: 1,
      },
      reviewBody: r.review_text,
      ...(r.review_date ? { datePublished: r.review_date } : {}),
    }));
  }

  return ld;
}

export function buildVenueFaqItems(
  venue: Pick<VenueMeta, "name" | "price" | "address" | "country">,
  cityName: string,
  locale: string
): VenueFaqItem[] {
  const realPrice = hasIndicativePrice(venue.price);
  const addr = venue.address ?? cityName;

  switch (locale) {
    case "vi":
      return [
        {
          question: `Làm sao đặt bàn tại ${venue.name}?`,
          answer: `Liên hệ Asia Night Life qua WhatsApp +65 8591 8191 hoặc dùng form đặt bàn trên trang. Concierge xác nhận tình trạng phòng và báo giá trong 15–30 phút.`,
        },
        {
          question: `Giá tại ${venue.name} khoảng bao nhiêu?`,
          answer: realPrice
            ? `Gói tại ${venue.name} thường từ ${venue.price}. Giá cuối tùy loại phòng, ngày, khung giờ và số lượng khách.`
            : `Giá tại ${venue.name} thay đổi theo loại phòng, ngày và khung giờ. Nhắn WhatsApp concierge 24/7 để nhận bảng giá mới nhất.`,
        },
        {
          question: `${venue.name} ở đâu?`,
          answer: `${venue.name} tọa lạc tại ${addr}, ${venue.country}.`,
        },
      ];
    case "zh":
      return [
        {
          question: `如何预订${venue.name}？`,
          answer: `请通过 WhatsApp (+65 8591 8191) 联系 Asia Night Life，或直接在本页提交预订表单。我们的24/7礼宾团队通常在15–30分钟内确认包厢与套餐。`,
        },
        {
          question: `${venue.name}的价格大概是多少？`,
          answer: realPrice
            ? `${venue.name}参考套餐价格通常从 ${venue.price} 起，实际费用取决于包厢房型、日期、时段及人数。`
            : `${venue.name}的价格会根据包厢大小、日期和人数有所不同。欢迎通过 WhatsApp 礼宾获取最新套餐报价。`,
        },
        {
          question: `${venue.name}的地址在哪里？`,
          answer: `${venue.name}位于 ${addr}（${venue.country}）。`,
        },
      ];
    case "ko":
      return [
        {
          question: `${venue.name} 예약은 어떻게 하나요?`,
          answer: `Asia Night Life WhatsApp(+65 8591 8191)으로 문의하거나 페이지 내 예약 폼을 이용해 주세요. 24시간 컨시어지가 15~30분 내에 가능 여부와 패키지를 안내해 드립니다.`,
        },
        {
          question: `${venue.name} 가격대는 어느 정도인가요?`,
          answer: realPrice
            ? `${venue.name} 패키지는 보통 ${venue.price}부터 시작하며, 룸 타입·요일·시간대·인원에 따라 달라질 수 있습니다.`
            : `${venue.name} 가격은 룸 크기, 날짜, 인원에 따라 달라집니다. 최신 요금과 패키지는 24시간 WhatsApp 컨시어지로 문의해 주세요.`,
        },
        {
          question: `${venue.name} 위치는 어디인가요?`,
          answer: `${venue.name}의 주소는 ${addr}, ${venue.country}입니다.`,
        },
      ];
    case "ja":
      return [
        {
          question: `${venue.name}の予約方法を教えてください。`,
          answer: `Asia Night LifeのWhatsApp（+65 8591 8191）または当ページの予約フォームからご連絡ください。24時間コンシェルジュが15〜30分ほどで空席とプランを確認いたします。`,
        },
        {
          question: `${venue.name}の料金目安はどのくらいですか？`,
          answer: realPrice
            ? `${venue.name}のプランは${venue.price}〜が目安です。お部屋タイプ、曜日、時間帯、人数により変動します。`
            : `${venue.name}の料金はお部屋サイズ・日程・人数により異なります。最新の料金とプランは24時間WhatsAppコンシェルジュへお問い合わせください。`,
        },
        {
          question: `${venue.name}の場所はどこですか？`,
          answer: `${venue.name}の所在地は ${addr}（${venue.country}）です。`,
        },
      ];
    case "th":
      return [
        {
          question: `จองโต๊ะหรือห้องที่ ${venue.name} ได้อย่างไร?`,
          answer: `ติดต่อ Asia Night Life ผ่าน WhatsApp +65 8591 8191 หรือกรอกแบบฟอร์มจองบนหน้านี้ ทีมคอนเซียร์จ 24 ชั่วโมงจะยืนยันห้องว่างและแพ็กเกจภายใน 15–30 นาที`,
        },
        {
          question: `ราคาที่ ${venue.name} ประมาณเท่าไร?`,
          answer: realPrice
            ? `แพ็กเกจที่ ${venue.name} โดยทั่วไปเริ่มต้นที่ ${venue.price} ราคาสุทธิขึ้นอยู่กับขนาดห้อง วัน เวลา และจำนวนผู้เข้าใช้บริการ`
            : `ราคาที่ ${venue.name} ขึ้นอยู่กับประเภทห้อง วันที่ และจำนวนลูกค้า สามารถทัก WhatsApp คอนเซียร์จ 24 ชั่วโมงเพื่อสอบถามราคาล่าสุดได้`,
        },
        {
          question: `${venue.name} ตั้งอยู่ที่ไหน?`,
          answer: `${venue.name} ตั้งอยู่ที่ ${addr}, ${venue.country}`,
        },
      ];
    case "id":
      return [
        {
          question: `Bagaimana cara booking di ${venue.name}?`,
          answer: `Hubungi Asia Night Life melalui WhatsApp +65 8591 8191 atau gunakan formulir booking di halaman ini. Concierge 24/7 kami mengonfirmasi ketersediaan dan paket dalam 15–30 menit.`,
        },
        {
          question: `Berapa kisaran harga di ${venue.name}?`,
          answer: realPrice
            ? `Paket di ${venue.name} umumnya mulai dari ${venue.price}. Harga akhir bergantung pada tipe ruangan, tanggal, jam, dan jumlah tamu.`
            : `Harga di ${venue.name} berbeda sesuai tipe ruangan, tanggal, dan jumlah tamu. Hubungi concierge WhatsApp 24/7 kami untuk info tarif terbaru.`,
        },
        {
          question: `Di mana lokasi ${venue.name}?`,
          answer: `${venue.name} berlokasi di ${addr}, ${venue.country}.`,
        },
      ];
    case "ru":
      return [
        {
          question: `Как забронировать стол или зал в ${venue.name}?`,
          answer: `Напишите консьержу Asia Night Life в WhatsApp +65 8591 8191 или заполните форму бронирования на странице. Подтверждение обычно занимает 15–30 минут.`,
        },
        {
          question: `Сколько стоит посещение ${venue.name}?`,
          answer: realPrice
            ? `Пакеты в ${venue.name} обычно начинаются от ${venue.price}. Итоговая стоимость зависит от типа зала, даты, времени и количества гостей.`
            : `Цены в ${venue.name} зависят от категории зала, дня недели и числа гостей. Актуальные тарифы уточняйте у нашего WhatsApp-консьержа 24/7.`,
        },
        {
          question: `Где находится ${venue.name}?`,
          answer: `${venue.name} расположен по адресу: ${addr}, ${venue.country}.`,
        },
      ];
    default:
      return [
        {
          question: `How do I book ${venue.name}?`,
          answer: `Contact Asia Night Life via WhatsApp at +65 8591 8191 or use the booking form on this page. Our concierge confirms availability, packages and pricing within 15–30 minutes.`,
        },
        {
          question: `What is the price range at ${venue.name}?`,
          answer: realPrice
            ? `Packages at ${venue.name} typically start from ${venue.price}. Final pricing depends on room type, date, time and group size.`
            : `Pricing at ${venue.name} varies by room type, date and group size. Message our 24/7 WhatsApp concierge for current packages and rates.`,
        },
        {
          question: `Where is ${venue.name} located?`,
          answer: `${venue.name} is located at ${addr}, ${venue.country}.`,
        },
      ];
  }
}

export function buildVenueFaqJsonLd(
  venue: VenueMeta,
  cityName: string,
  locale: string
): Record<string, unknown> {
  const items = buildVenueFaqItems(venue, cityName, locale);
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: localeToLanguage[locale] || "en",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}
