import { cleanTruncate, hasIndicativePrice } from "@/lib/venue-schema";

type VenueSEOParams = {
  name: string;
  category: string;
  cityName: string;
  country: string;
  price?: string | null;
  description?: string | null;
};

type VenueSEOResult = { title: string; description: string; keywords: string };

const SHORT_CATEGORY: Record<string, string> = {
  "Nightclub / clubbing": "Nightclub",
  "Live house / Beer club": "Live House",
  "Lounge / Speakeasy bar": "Lounge",
  Restaurants: "Restaurant",
};

function shortCategory(cat: string): string {
  return SHORT_CATEGORY[cat] ?? cat;
}

/** Build a clean, non-truncated title in "Name – Category in City" form (<= 60 chars when possible). */
function buildVenueTitle(name: string, category: string, cityName: string, prep = "in"): string {
  const cat = shortCategory(category);
  const base = `${name} – ${cat} ${prep} ${cityName}`;
  const withBrand = `${base} | Asia Night Life`;
  if (withBrand.length <= 60) return withBrand;
  if (base.length <= 60) return base;
  const noPrep = `${name} – ${cat}, ${cityName}`;
  if (noPrep.length <= 60) return noPrep;
  return `${name} – ${cityName}`;
}

/** Clean venue description so it doesn't repetitively begin with "About <Name>". */
function cleanVenueDescription(raw: string | null | undefined, venueName: string): string {
  if (!raw) return "";
  let cleaned = raw
    .replace(/[#*_\x60>]/g, "")
    .replace(/\s+/g, " ")
    .trim();

  // Strip leading "About <Venue Name> " or "About " heading copied from markdown
  const escapedName = venueName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  cleaned = cleaned
    .replace(new RegExp(`^about\\s+${escapedName}\\s*[:–—\\-]?\\s*`, "i"), "")
    .replace(/^about\s+(the\s+venue|us)?\s*[:\-–—]?\s*/i, "")
    .trim();

  if (cleaned.length < 30) return "";
  return cleanTruncate(cleaned, 155);
}

const VENUE_TEMPLATES: Record<string, (p: VenueSEOParams) => VenueSEOResult> = {
  en: (p) => {
    const pricePart = hasIndicativePrice(p.price) ? `From ${p.price}. ` : "";
    const desc =
      cleanVenueDescription(p.description, p.name) ||
      `Book ${p.name} — ${shortCategory(p.category)} in ${p.cityName}. ${pricePart}Reserve via 24/7 WhatsApp concierge at Asia Night Life.`;
    return {
      title: buildVenueTitle(p.name, p.category, p.cityName, "in"),
      description: desc,
      keywords: [p.name, p.category, p.cityName, p.country, "booking", "nightlife"].join(", "),
    };
  },
  vi: (p) => {
    const pricePart = hasIndicativePrice(p.price) ? `Giá từ ${p.price}. ` : "";
    const desc =
      cleanVenueDescription(p.description, p.name) ||
      `Đặt bàn ${p.name} — ${shortCategory(p.category)} tại ${p.cityName}, ${p.country}. ${pricePart}Concierge WhatsApp 24/7.`;
    return {
      title: buildVenueTitle(p.name, p.category, p.cityName, "tại"),
      description: desc,
      keywords: [p.name, p.category, p.cityName, p.country, "đặt bàn", "nightlife"].join(", "),
    };
  },
  zh: (p) => ({
    title: buildVenueTitle(p.name, p.category, p.cityName, "in"),
    description:
      cleanVenueDescription(p.description, p.name) ||
      `预订${p.name}——${p.cityName}${shortCategory(p.category)}。${hasIndicativePrice(p.price) ? `价格从${p.price}起。` : ""}WhatsApp礼宾24/7。`,
    keywords: [p.name, p.category, p.cityName, p.country, "预订", "夜生活"].join(", "),
  }),
  th: (p) => ({
    title: buildVenueTitle(p.name, p.category, p.cityName, "in"),
    description:
      cleanVenueDescription(p.description, p.name) ||
      `จอง ${p.name} — ${shortCategory(p.category)} ใน ${p.cityName}${hasIndicativePrice(p.price) ? ` เริ่ม ${p.price}` : ""} ผ่าน WhatsApp 24/7`,
    keywords: [p.name, p.category, p.cityName, "จอง", "ไนท์ไลฟ์"].join(", "),
  }),
  id: (p) => ({
    title: buildVenueTitle(p.name, p.category, p.cityName, "di"),
    description:
      cleanVenueDescription(p.description, p.name) ||
      `Pesan ${p.name} — ${shortCategory(p.category)} di ${p.cityName}. ${hasIndicativePrice(p.price) ? `Dari ${p.price}. ` : ""}WhatsApp 24/7.`,
    keywords: [p.name, p.category, p.cityName, "booking", "nightlife"].join(", "),
  }),
  ja: (p) => ({
    title: buildVenueTitle(p.name, p.category, p.cityName, "in"),
    description:
      cleanVenueDescription(p.description, p.name) ||
      `${p.cityName}の${p.name}（${shortCategory(p.category)}）を予約。${hasIndicativePrice(p.price) ? `料金${p.price}〜。` : ""}WhatsApp 24時間。`,
    keywords: [p.name, p.category, p.cityName, "予約", "ナイトライフ"].join(", "),
  }),
  ko: (p) => ({
    title: buildVenueTitle(p.name, p.category, p.cityName, "in"),
    description:
      cleanVenueDescription(p.description, p.name) ||
      `${p.cityName} ${p.name} 예약. ${hasIndicativePrice(p.price) ? `${p.price}부터. ` : ""}WhatsApp 24/7.`,
    keywords: [p.name, p.category, p.cityName, "예약", "나이트라이프"].join(", "),
  }),
  ru: (p) => ({
    title: buildVenueTitle(p.name, p.category, p.cityName, "in"),
    description:
      cleanVenueDescription(p.description, p.name) ||
      `Бронируйте ${p.name} — ${shortCategory(p.category)} в ${p.cityName}. ${hasIndicativePrice(p.price) ? `От ${p.price}. ` : ""}WhatsApp 24/7.`,
    keywords: [p.name, p.category, p.cityName, "бронирование", "nightlife"].join(", "),
  }),
};

export function venueSEOForLocale(locale: string, params: VenueSEOParams): VenueSEOResult {
  const fn = VENUE_TEMPLATES[locale] ?? VENUE_TEMPLATES.en;
  return fn(params);
}
