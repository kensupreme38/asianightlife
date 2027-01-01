import type { VenueMeta } from "./venue-server";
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
    logo: venue.logo_url || undefined,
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

  if (locale === "vi") {
    return [
      {
        question: `Làm sao đặt bàn tại ${venue.name}?`,
        answer: `Liên hệ Asia Night Life qua WhatsApp +65 8591 8191 hoặc dùng form đặt bàn trên trang. Concierge xác nhận trong 15–30 phút.`,
      },
      {
        question: `Giá tại ${venue.name} khoảng bao nhiêu?`,
        answer: realPrice
          ? `Gói tại ${venue.name} thường từ ${venue.price}. Giá cuối tùy loại phòng, ngày, giờ và số người.`
          : `Giá tại ${venue.name} thay đổi theo loại phòng, ngày và khung giờ. Nhắn WhatsApp concierge để nhận báo giá mới nhất.`,
      },
      {
        question: `${venue.name} ở đâu?`,
        answer: `${venue.name} tại ${venue.address ?? cityName}, ${venue.country}.`,
      },
    ];
  }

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
      answer: `${venue.name} is located at ${venue.address ?? cityName}, ${venue.country}.`,
    },
  ];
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
