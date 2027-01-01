import type { CityConfig } from "@/lib/cities";
import type { CountryConfig } from "@/lib/countries";
import type { CategoryConfig } from "@/lib/categories";
import type { LocaleSEOMap, LocalizedPageSEO } from "./types";
import { resolveLocalizedSEO } from "./resolve";
import { mergeLocaleMaps } from "./merge";
import { CITY_SEO_TRANSLATIONS } from "./vi-cities";
import { INTL_CITY_SEO } from "./intl-cities";
import { COUNTRY_SEO_TRANSLATIONS } from "./vi-countries";
import { INTL_COUNTRY_SEO } from "./intl-countries";
import { CATEGORY_SEO_TRANSLATIONS } from "./vi-categories";
import { INTL_CATEGORY_SEO } from "./intl-categories";
import { venueSEOForLocale as buildVenueSEO } from "./venue-locale";
import { CATEGORY_TEXT_OVERRIDES, PHNOM_PENH_OVERRIDES } from "./listing-overrides";
import { LISTING_FAQ_OVERRIDES } from "./listing-faq-overrides";

export { localizedPlaceName, localizedCategoryName } from "./listing-overrides";

const MERGED_CITY_SEO = mergeLocaleMaps(CITY_SEO_TRANSLATIONS, INTL_CITY_SEO, {
  "phnom-penh-nightlife": PHNOM_PENH_OVERRIDES,
});
const MERGED_COUNTRY_SEO = mergeLocaleMaps(COUNTRY_SEO_TRANSLATIONS, INTL_COUNTRY_SEO);
// Template-generated category texts are replaced, but existing localized FAQs are kept.
const MERGED_CATEGORY_SEO = mergeLocaleMaps(CATEGORY_SEO_TRANSLATIONS, INTL_CATEGORY_SEO);
for (const [slug, locales] of Object.entries(CATEGORY_TEXT_OVERRIDES)) {
  MERGED_CATEGORY_SEO[slug] = { ...(MERGED_CATEGORY_SEO[slug] ?? {}) };
  for (const [loc, seo] of Object.entries(locales)) {
    const prev = MERGED_CATEGORY_SEO[slug][loc];
    MERGED_CATEGORY_SEO[slug][loc] = { ...seo!, faqs: prev?.faqs?.length ? prev.faqs : [] };
  }
}


// Listing FAQs that previously fell back to English. Existing localized FAQs are kept.
function applyFaqOverrides(
  target: Record<string, LocaleSEOMap>,
  overrides: Record<string, Partial<Record<string, { question: string; answer: string }[]>>>,
  keyFor: (slug: string) => string = (slug) => slug
) {
  for (const [slug, locales] of Object.entries(overrides)) {
    const id = keyFor(slug);
    const current = target[id];
    if (!current) continue;
    for (const [loc, faqs] of Object.entries(locales)) {
      const prev = current[loc];
      if (!prev || !faqs?.length || prev.faqs?.length) continue;
      current[loc] = { ...prev, faqs };
    }
  }
}
applyFaqOverrides(MERGED_CITY_SEO, LISTING_FAQ_OVERRIDES.city);
applyFaqOverrides(MERGED_COUNTRY_SEO, LISTING_FAQ_OVERRIDES.country, (slug) =>
  slug === "south-korea" ? "South Korea" : slug.charAt(0).toUpperCase() + slug.slice(1)
);
applyFaqOverrides(MERGED_CATEGORY_SEO, LISTING_FAQ_OVERRIDES.category);

function cityToSEO(city: CityConfig): LocalizedPageSEO {
  return {
    seoTitle: city.seoTitle,
    seoDescription: city.seoDescription,
    seoKeywords: city.seoKeywords,
    heroTitle: city.heroTitle,
    heroSubtitle: city.heroSubtitle,
    intro: city.intro,
    faqs: city.faqs,
  };
}

function countryToSEO(country: CountryConfig): LocalizedPageSEO {
  return {
    seoTitle: country.seoTitle,
    seoDescription: country.seoDescription,
    seoKeywords: country.seoKeywords,
    heroTitle: country.heroTitle,
    heroSubtitle: country.heroSubtitle,
    intro: country.intro,
    faqs: country.faqs,
  };
}

function categoryToSEO(category: CategoryConfig): LocalizedPageSEO {
  return {
    seoTitle: category.seoTitle,
    seoDescription: category.seoDescription,
    seoKeywords: category.seoKeywords,
    heroTitle: category.heroTitle,
    heroSubtitle: category.heroSubtitle,
    intro: category.intro,
    faqs: category.faqs,
  };
}

export function localizeCity(city: CityConfig, locale: string): CityConfig {
  const seo = resolveLocalizedSEO(locale, cityToSEO(city), MERGED_CITY_SEO[city.slug]);
  return { ...city, ...seo };
}

export function localizeCountry(country: CountryConfig, locale: string): CountryConfig {
  const seo = resolveLocalizedSEO(locale, countryToSEO(country), MERGED_COUNTRY_SEO[country.id]);
  return { ...country, ...seo };
}

export function localizeCategory(category: CategoryConfig, locale: string): CategoryConfig {
  const seo = resolveLocalizedSEO(
    locale,
    categoryToSEO(category),
    MERGED_CATEGORY_SEO[category.slug]
  );
  return { ...category, ...seo };
}

export function citySEOForLocale(city: CityConfig, locale: string): LocalizedPageSEO {
  return resolveLocalizedSEO(locale, cityToSEO(city), MERGED_CITY_SEO[city.slug]);
}

export function countrySEOForLocale(country: CountryConfig, locale: string): LocalizedPageSEO {
  return resolveLocalizedSEO(locale, countryToSEO(country), MERGED_COUNTRY_SEO[country.id]);
}

export function categorySEOForLocale(category: CategoryConfig, locale: string): LocalizedPageSEO {
  return resolveLocalizedSEO(
    locale,
    categoryToSEO(category),
    MERGED_CATEGORY_SEO[category.slug]
  );
}

export function venueSEOForLocale(
  locale: string,
  params: {
    name: string;
    category: string;
    cityName: string;
    country: string;
    price?: string | null;
    description?: string | null;
  }
): { title: string; description: string; keywords: string } {
  return buildVenueSEO(locale, params);
}
