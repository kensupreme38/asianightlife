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
};

export function schemaTypeForCategory(category: string): string {
  return CATEGORY_SCHEMA_TYPES[category] ?? "LocalBusiness";
}

/** Normalize free-text hours to schema.org openingHours format when possible */
export function normalizeOpeningHours(hours: string | null | undefined): string | undefined {
  if (!hours?.trim()) return undefined;
  const trimmed = hours.trim();
  if (/^\d{1,2}:\d{2}/.test(trimmed)) {
    return `Mo-Su ${trimmed.replace(/\s*[-–]\s*/g, "-")}`;
  }
  return trimmed;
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
      venue.description?.replace(/[#*]/g, "").substring(0, 500) ||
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
