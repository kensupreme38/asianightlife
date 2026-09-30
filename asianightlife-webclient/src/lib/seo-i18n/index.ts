import type { CityConfig } from "@/lib/cities";
import type { CountryConfig } from "@/lib/countries";
import type { CategoryConfig } from "@/lib/categories";
import type { LocalizedPageSEO } from "./types";
import { resolveLocalizedSEO } from "./resolve";
import { mergeLocaleMaps } from "./merge";
import { CITY_SEO_TRANSLATIONS } from "./vi-cities";
import { INTL_CITY_SEO } from "./intl-cities";
import { COUNTRY_SEO_TRANSLATIONS } from "./vi-countries";
import { INTL_COUNTRY_SEO } from "./intl-countries";
import { CATEGORY_SEO_TRANSLATIONS } from "./vi-categories";
import { INTL_CATEGORY_SEO } from "./intl-categories";
import { venueSEOForLocale as buildVenueSEO } from "./venue-locale";

const MERGED_CITY_SEO = mergeLocaleMaps(CITY_SEO_TRANSLATIONS, INTL_CITY_SEO);
const MERGED_COUNTRY_SEO = mergeLocaleMaps(COUNTRY_SEO_TRANSLATIONS, INTL_COUNTRY_SEO);
const MERGED_CATEGORY_SEO = mergeLocaleMaps(CATEGORY_SEO_TRANSLATIONS, INTL_CATEGORY_SEO);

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
