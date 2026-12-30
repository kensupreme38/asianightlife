import type { VenueMeta } from "./venue-server";

export type VenueReviewRow = {
  author: string;
  rating: number;
  review_text: string;
  review_date?: string | null;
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

/** Cleanly strip markdown and truncate at sentence or word boundary (never mid-word). */
export function cleanTruncate(raw: string | null | undefined, maxLen = 300): string {
  if (!raw) return "";
  const cleaned = raw
    .replace(/[#*_\x60>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (cleaned.length <= maxLen) return cleaned;

  // Prefer ending at a sentence boundary within the last 40% of maxLen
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

  // Otherwise end at the last word boundary
  const lastSpace = slice.lastIndexOf(" ");
  if (lastSpace > 0) {
    return `${slice.slice(0, lastSpace).replace(/[,;:\-–—]+$/, "").trim()}…`;
  }
  return `${slice.trim()}…`;
}

const DAY_ABBR: Record<string, string> = {
  monday: "Mo",
  mon: "Mo",
  mo: "Mo",
  tuesday: "Tu",
  tue: "Tu",
  tu: "Tu",
  wednesday: "We",
  wed: "We",
  we: "We",
  thursday: "Th",
  thu: "Th",
  th: "Th",
  friday: "Fr",
  fri: "Fr",
  fr: "Fr",
  saturday: "Sa",
  sat: "Sa",
  sa: "Sa",
  sunday: "Su",
  sun: "Su",
  su: "Su",
};

function parseTime12or24(raw: string): string | null {
  const m = raw.trim().match(/^(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?$/i);
  if (!m) return null;
  let hour = parseInt(m[1], 10);
  const min = m[2] ? parseInt(m[2], 10) : 0;
  const meridiem = m[3]?.toLowerCase();

  if (min < 0 || min > 59) return null;

  if (meridiem === "am") {
    if (hour === 12) hour = 0;
    else if (hour > 23) return null;
  } else if (meridiem === "pm") {
    if (hour >= 1 && hour < 12) hour += 12;
    else if (hour > 23) return null;
  } else if (hour > 23) {
    return null;
  }

  if (hour === 24 && min === 0) hour = 0;
  if (hour < 0 || hour > 23) return null;

  return `${String(hour).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
}

function parseTimeRange(raw: string): string | null {
  const cleaned = raw
    .replace(/\(daily\)/gi, "")
    .replace(/\bdaily\b/gi, "")
    .replace(/\b(mon\s*[-–]\s*sun|mo\s*[-–]\s*su)\b/gi, "")
    .trim();

  if (/^24\s*\/\s*7$/i.test(cleaned) || /^24\s*hours?$/i.test(cleaned)) {
    return "00:00-23:59";
  }

  const m = cleaned.match(
    /(\d{1,2}(?:[:.]\d{2})?\s*(?:am|pm)?)\s*[-–—to]+\s*(\d{1,2}(?:[:.]\d{2})?\s*(?:am|pm)?)/i
  );
  if (!m) return null;

  const start = parseTime12or24(m[1]);
  const end = parseTime12or24(m[2]);
  if (!start || !end) return null;
  return `${start}-${end}`;
}

function normalizeDayKey(key: string): string | null {
  const range = key.trim().match(/^([a-z]+)\s*[-–]\s*([a-z]+)$/i);
  if (range) {
    const a = DAY_ABBR[range[1].toLowerCase()];
    const b = DAY_ABBR[range[2].toLowerCase()];
    if (a && b) return `${a}-${b}`;
  }
  const single = DAY_ABBR[key.trim().toLowerCase()];
  return single ?? null;
}

/**
 * Normalize free-text or JSON hours into valid Schema.org openingHours format
 * (e.g. "Mo-Su 16:00-03:00" or ["Mo 15:00-00:00", ...]).
 * Returns undefined if hours are unknown/unparseable (e.g. "Check with venue", "Late").
 */
export function normalizeOpeningHours(
  hours: string | Record<string, string | undefined> | null | undefined
): string | string[] | undefined {
  if (!hours) return undefined;

  // Handle JSON object or JSON-encoded string
  let obj: Record<string, unknown> | null = null;
  if (typeof hours === "object") {
    obj = hours;
  } else {
    const trimmed = hours.trim();
    if (!trimmed) return undefined;
    if (/check with venue|contact for hours|vary|varies|tbd|late|n\/a/i.test(trimmed)) {
      return undefined;
    }
    if (trimmed.startsWith("{")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          obj = parsed as Record<string, unknown>;
        }
      } catch {
        return undefined;
      }
    } else {
      const range = parseTimeRange(trimmed);
      if (!range) return undefined;
      return `Mo-Su ${range}`;
    }
  }

  if (obj) {
    const specs: string[] = [];
    for (const [k, v] of Object.entries(obj)) {
      if (typeof v !== "string") continue;
      const dayCode = normalizeDayKey(k);
      const timeRange = parseTimeRange(v);
      if (dayCode && timeRange) {
        specs.push(`${dayCode} ${timeRange}`);
      }
    }
    if (specs.length === 0) return undefined;
    return specs.length === 1 ? specs[0] : specs;
  }

  return undefined;
}

export function buildVenueJsonLd({
  venue,
  cityName,
  venueUrl,
  reviews = [],
}: {
  venue: VenueMeta;
  cityName: string;
  venueUrl: string;
  reviews?: VenueReviewRow[];
}): Record<string, unknown> {
  const schemaType = schemaTypeForCategory(venue.category);
  const openingHours = normalizeOpeningHours(venue.hours);

  const ld: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": schemaType,
    name: venue.name,
    description:
      cleanTruncate(venue.description, 400) ||
      `${venue.name} - ${venue.category} in ${cityName}`,
    image: venue.main_image_url || undefined,
    address: {
      "@type": "PostalAddress",
      streetAddress: venue.address,
      addressLocality: cityName,
      addressCountry: venue.country,
    },
    telephone: venue.phone || undefined,
    priceRange: venue.price || undefined,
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

export function buildVenueFaqJsonLd(
  venue: VenueMeta,
  cityName: string,
  locale: string
): Record<string, unknown> {
  if (locale === "vi") {
    return {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: `Làm sao đặt bàn tại ${venue.name}?`,
          acceptedAnswer: {
            "@type": "Answer",
            text: `Liên hệ Asia Night Life qua WhatsApp +65 8591 8191 hoặc dùng form đặt bàn trên trang. Concierge xác nhận trong 15–30 phút.`,
          },
        },
        {
          "@type": "Question",
          name: `Giá tại ${venue.name} khoảng bao nhiêu?`,
          acceptedAnswer: {
            "@type": "Answer",
            text: venue.price
              ? `Gói tại ${venue.name} thường từ ${venue.price}. Giá cuối tùy loại phòng, ngày, giờ và số người.`
              : `Giá thay đổi theo loại phòng và ngày. Nhắn WhatsApp concierge để biết giá mới nhất tại ${venue.name}.`,
          },
        },
        {
          "@type": "Question",
          name: `${venue.name} ở đâu?`,
          acceptedAnswer: {
            "@type": "Answer",
            text: `${venue.name} tại ${venue.address ?? cityName}, ${venue.country}.`,
          },
        },
      ],
    };
  }

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: `How do I book ${venue.name}?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: `Contact Asia Night Life via WhatsApp at +65 8591 8191 or use the booking form on this page. Our concierge confirms availability, packages and pricing within 15–30 minutes.`,
        },
      },
      {
        "@type": "Question",
        name: `What is the price range at ${venue.name}?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: venue.price
            ? `Packages at ${venue.name} typically start from ${venue.price}. Final pricing depends on room type, date, time and group size.`
            : `Pricing varies by room type and date. WhatsApp our concierge for the latest packages at ${venue.name}.`,
        },
      },
      {
        "@type": "Question",
        name: `Where is ${venue.name} located?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: `${venue.name} is located at ${venue.address ?? cityName}, ${venue.country}.`,
        },
      },
    ],
  };
}
