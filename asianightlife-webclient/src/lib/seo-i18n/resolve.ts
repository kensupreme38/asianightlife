import type { LocalizedPageSEO } from "./types";

export function resolveLocalizedSEO(
  locale: string,
  fallback: LocalizedPageSEO,
  translations?: Partial<Record<string, LocalizedPageSEO>>
): LocalizedPageSEO {
  if (locale === "en" || !translations) return fallback;
  const localized = translations[locale];
  if (!localized) return fallback;
  return {
    ...fallback,
    ...localized,
    faqs: localized.faqs.length > 0 ? localized.faqs : fallback.faqs,
  };
}
