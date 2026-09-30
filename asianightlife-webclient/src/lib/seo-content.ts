import type { CityConfig } from "./cities";
import type { CountryConfig } from "./countries";
import type { CategoryConfig } from "./categories";
import {
  citySEOForLocale,
  countrySEOForLocale,
  categorySEOForLocale,
  venueSEOForLocale,
} from "./seo-i18n";

export interface SEOContent {
  title: string;
  description: string;
  keywords: string[];
  heading: string;
}

function toSEOContent(bundle: {
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string[];
  heroTitle: string;
}): SEOContent {
  return {
    title: bundle.seoTitle,
    description: bundle.seoDescription,
    keywords: bundle.seoKeywords,
    heading: bundle.heroTitle,
  };
}

export function generateVenueSEOContent(
  name: string,
  category: string,
  country: string,
  address: string,
  price?: string,
  description?: string,
  locale = "en",
  cityName?: string
): SEOContent {
  const city = cityName || country;
  const seo = venueSEOForLocale(locale, {
    name,
    category,
    cityName: city,
    country,
    price,
    description,
  });
  return {
    title: seo.title,
    description: seo.description,
    keywords: seo.keywords.split(", "),
    heading: `${name} - ${category}`,
  };
}

export function generateDJSEOContent(
  name: string,
  country?: string,
  genres?: string[],
  bio?: string
): SEOContent {
  const keywords = [
    name.toLowerCase(),
    "dj",
    "disc jockey",
    "music",
    "nightlife",
    "voting",
    "asia night life",
  ];

  if (country) keywords.push(country.toLowerCase());
  if (genres) keywords.push(...genres.map((g) => g.toLowerCase()));

  const title = `${name} - DJ Profile${country ? ` in ${country}` : ""} | Asia Night Life`;

  const generatedDescription =
    bio ||
    `Discover ${name}'s DJ profile${country ? ` from ${country}` : ""}${genres && genres.length > 0 ? ` specializing in ${genres.join(", ")}` : ""}. View profile, vote, and see rankings on Asia Night Life's DJ voting platform.`;

  return {
    title,
    description: generatedDescription,
    keywords,
    heading: `${name} - DJ Profile`,
  };
}

export function generateCitySEOContent(city: CityConfig, locale = "en"): SEOContent {
  return toSEOContent(citySEOForLocale(city, locale));
}

export function generateCountrySEOContent(country: CountryConfig, locale = "en"): SEOContent {
  return toSEOContent(countrySEOForLocale(country, locale));
}

export function generateCategorySEOContent(
  category: CategoryConfig | string,
  locale = "en",
  country?: string
): SEOContent {
  if (typeof category === "string") {
    const keywords = [
      category.toLowerCase(),
      "ktv",
      "karaoke",
      "nightlife",
      "entertainment",
      country?.toLowerCase() || "",
      "asia night life",
    ].filter(Boolean);

    const location = country ? ` in ${country}` : "";
    const title = `${category} Venues${location} | Asia Night Life`;
    const description = `Discover the best ${category.toLowerCase()} venues${location}. Browse listings, compare prices, and book your entertainment venue at Asia Night Life.`;

    return {
      title,
      description,
      keywords,
      heading: `${category} Venues${location}`,
    };
  }

  return toSEOContent(categorySEOForLocale(category, locale));
}
