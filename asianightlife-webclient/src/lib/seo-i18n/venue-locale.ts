type VenueSEOParams = {
  name: string;
  category: string;
  cityName: string;
  country: string;
  price?: string | null;
  description?: string | null;
};

type VenueSEOResult = { title: string; description: string; keywords: string };

const VENUE_TEMPLATES: Record<
  string,
  (p: VenueSEOParams) => VenueSEOResult
> = {
  en: (p) => {
    const desc =
      p.description?.replace(/[#*]/g, "").substring(0, 150) ||
      `Book ${p.name} - Premium ${p.category} in ${p.cityName}. ${p.price ? `From ${p.price}.` : ""} Reserve via WhatsApp at Asia Night Life.`;
    return {
      title: `${p.name} – ${p.category} in ${p.cityName} | Book Now | Asia Night Life`,
      description: desc,
      keywords: [p.name, p.category, p.cityName, p.country, "booking", "nightlife", "singapore", "vietnam"].join(", "),
    };
  },
  vi: (p) => {
    const desc =
      p.description?.replace(/[#*]/g, "").substring(0, 150) ||
      `Đặt bàn ${p.name} — ${p.category} tại ${p.cityName}, ${p.country}. ${p.price ? `Giá từ ${p.price}.` : ""} Đặt qua WhatsApp concierge 24/7.`;
    return {
      title: `${p.name} – ${p.category} tại ${p.cityName} | Đặt Bàn Asia Night Life`,
      description: desc,
      keywords: [p.name, p.category, p.cityName, p.country, "đặt bàn", "nightlife", "ktv", "club", "singapore", "việt nam"].join(", "),
    };
  },
  zh: (p) => ({
    title: `${p.name} – ${p.category}｜${p.cityName} | Asia Night Life`,
    description:
      p.description?.replace(/[#*]/g, "").substring(0, 150) ||
      `预订${p.name}——${p.cityName}${p.category}。${p.price ? `价格从${p.price}起。` : ""}WhatsApp礼宾24/7。`,
    keywords: [p.name, p.category, p.cityName, p.country, "预订", "夜生活", "新加坡", "越南"].join(", "),
  }),
  th: (p) => ({
    title: `${p.name} – ${p.category} ใน${p.cityName} | Asia Night Life`,
    description:
      p.description?.replace(/[#*]/g, "").substring(0, 150) ||
      `จอง ${p.name} — ${p.category} ใน ${p.cityName}${p.price ? ` เริ่ม ${p.price}` : ""} ผ่าน WhatsApp 24/7`,
    keywords: [p.name, p.category, p.cityName, "จอง", "ไนท์ไลฟ์"].join(", "),
  }),
  id: (p) => ({
    title: `${p.name} – ${p.category} di ${p.cityName} | Asia Night Life`,
    description:
      p.description?.replace(/[#*]/g, "").substring(0, 150) ||
      `Pesan ${p.name} — ${p.category} di ${p.cityName}. ${p.price ? `Dari ${p.price}.` : ""} WhatsApp 24/7.`,
    keywords: [p.name, p.category, p.cityName, "booking", "nightlife"].join(", "),
  }),
  ja: (p) => ({
    title: `${p.name} – ${p.category}｜${p.cityName} | Asia Night Life`,
    description:
      p.description?.replace(/[#*]/g, "").substring(0, 150) ||
      `${p.cityName}の${p.name}（${p.category}）を予約。${p.price ? `料金${p.price}〜。` : ""}WhatsApp 24時間。`,
    keywords: [p.name, p.category, p.cityName, "予約", "ナイトライフ"].join(", "),
  }),
  ko: (p) => ({
    title: `${p.name} – ${p.cityName} ${p.category} | Asia Night Life`,
    description:
      p.description?.replace(/[#*]/g, "").substring(0, 150) ||
      `${p.cityName} ${p.name} 예약. ${p.price ? `${p.price}부터.` : ""} WhatsApp 24/7.`,
    keywords: [p.name, p.category, p.cityName, "예약", "나이트라이프"].join(", "),
  }),
  ru: (p) => ({
    title: `${p.name} – ${p.category}, ${p.cityName} | Asia Night Life`,
    description:
      p.description?.replace(/[#*]/g, "").substring(0, 150) ||
      `Бронируйте ${p.name} — ${p.category} в ${p.cityName}. ${p.price ? `От ${p.price}.` : ""} WhatsApp 24/7.`,
    keywords: [p.name, p.category, p.cityName, "бронирование", "nightlife"].join(", "),
  }),
};

export function venueSEOForLocale(locale: string, params: VenueSEOParams): VenueSEOResult {
  const fn = VENUE_TEMPLATES[locale] ?? VENUE_TEMPLATES.en;
  return fn(params);
}
