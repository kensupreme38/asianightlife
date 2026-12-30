import { cleanTruncate } from "@/lib/venue-schema";

type VenueSEOParams = {
  name: string;
  category: string;
  cityName: string;
  country: string;
  price?: string | null;
  description?: string | null;
};

type VenueSEOResult = { title: string; description: string; keywords: string };

function compactTitle(primary: string, brand = "Asia Night Life"): string {
  const full = `${primary} | ${brand}`;
  if (full.length <= 60) return full;
  const maxPrimary = Math.max(20, 60 - brand.length - 3);
  return `${cleanTruncate(primary, maxPrimary)} | ${brand}`;
}

const VENUE_TEMPLATES: Record<string, (p: VenueSEOParams) => VenueSEOResult> = {
  en: (p) => {
    const desc =
      cleanTruncate(p.description, 155) ||
      `Book ${p.name} — ${p.category} in ${p.cityName}. ${p.price ? `From ${p.price}. ` : ""}Reserve via WhatsApp at Asia Night Life.`;
    return {
      title: compactTitle(`${p.name} – ${p.category}, ${p.cityName}`),
      description: desc,
      keywords: [p.name, p.category, p.cityName, p.country, "booking", "nightlife"].join(", "),
    };
  },
  vi: (p) => {
    const desc =
      cleanTruncate(p.description, 155) ||
      `Đặt bàn ${p.name} — ${p.category} tại ${p.cityName}, ${p.country}. ${p.price ? `Giá từ ${p.price}. ` : ""}Concierge WhatsApp 24/7.`;
    return {
      title: compactTitle(`${p.name} – ${p.category} ${p.cityName}`),
      description: desc,
      keywords: [p.name, p.category, p.cityName, p.country, "đặt bàn", "nightlife"].join(", "),
    };
  },
  zh: (p) => ({
    title: compactTitle(`${p.name} – ${p.cityName}${p.category}`),
    description:
      cleanTruncate(p.description, 155) ||
      `预订${p.name}——${p.cityName}${p.category}。${p.price ? `价格从${p.price}起。` : ""}WhatsApp礼宾24/7。`,
    keywords: [p.name, p.category, p.cityName, p.country, "预订", "夜生活"].join(", "),
  }),
  th: (p) => ({
    title: compactTitle(`${p.name} – ${p.category} ${p.cityName}`),
    description:
      cleanTruncate(p.description, 155) ||
      `จอง ${p.name} — ${p.category} ใน ${p.cityName}${p.price ? ` เริ่ม ${p.price}` : ""} ผ่าน WhatsApp 24/7`,
    keywords: [p.name, p.category, p.cityName, "จอง", "ไนท์ไลฟ์"].join(", "),
  }),
  id: (p) => ({
    title: compactTitle(`${p.name} – ${p.category} ${p.cityName}`),
    description:
      cleanTruncate(p.description, 155) ||
      `Pesan ${p.name} — ${p.category} di ${p.cityName}. ${p.price ? `Dari ${p.price}. ` : ""}WhatsApp 24/7.`,
    keywords: [p.name, p.category, p.cityName, "booking", "nightlife"].join(", "),
  }),
  ja: (p) => ({
    title: compactTitle(`${p.name} – ${p.cityName}${p.category}`),
    description:
      cleanTruncate(p.description, 155) ||
      `${p.cityName}の${p.name}（${p.category}）を予約。${p.price ? `料金${p.price}〜。` : ""}WhatsApp 24時間。`,
    keywords: [p.name, p.category, p.cityName, "予約", "ナイトライフ"].join(", "),
  }),
  ko: (p) => ({
    title: compactTitle(`${p.name} – ${p.cityName} ${p.category}`),
    description:
      cleanTruncate(p.description, 155) ||
      `${p.cityName} ${p.name} 예약. ${p.price ? `${p.price}부터. ` : ""}WhatsApp 24/7.`,
    keywords: [p.name, p.category, p.cityName, "예약", "나이트라이프"].join(", "),
  }),
  ru: (p) => ({
    title: compactTitle(`${p.name} – ${p.category}, ${p.cityName}`),
    description:
      cleanTruncate(p.description, 155) ||
      `Бронируйте ${p.name} — ${p.category} в ${p.cityName}. ${p.price ? `От ${p.price}. ` : ""}WhatsApp 24/7.`,
    keywords: [p.name, p.category, p.cityName, "бронирование", "nightlife"].join(", "),
  }),
};

export function venueSEOForLocale(locale: string, params: VenueSEOParams): VenueSEOResult {
  const fn = VENUE_TEMPLATES[locale] ?? VENUE_TEMPLATES.en;
  return fn(params);
}
