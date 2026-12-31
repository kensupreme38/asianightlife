import { Metadata } from "next";
import { routing } from "@/i18n/routing";

export const SITE_URL = "https://asianightlife.sg";
const baseUrl = SITE_URL;

// Map locale codes to BCP 47 language codes for hreflang and <html lang>
export const localeToLanguage: Record<string, string> = {
  en: "en",
  vi: "vi",
  zh: "zh-Hans",
  id: "id",
  ja: "ja",
  ko: "ko",
  ru: "ru",
  th: "th",
};

export function localeToHtmlLang(locale: string): string {
  return localeToLanguage[locale] || "en";
}

/** Build locale-aware path respecting localePrefix: 'as-needed' */
export function buildLocalePath(locale: string, barePath: string = ""): string {
  const normalized =
    !barePath || barePath === "/"
      ? ""
      : barePath.startsWith("/")
      ? barePath
      : `/${barePath}`;
  if (locale === routing.defaultLocale) {
    return normalized || "/";
  }
  return `/${locale}${normalized}`;
}

/** Build full locale-aware URL */
export function buildLocaleUrl(locale: string, barePath: string = ""): string {
  const lp = buildLocalePath(locale, barePath);
  return lp === "/" ? baseUrl : `${baseUrl}${lp}`;
}

/** Metadata for pages that must not appear in search results */
export const privatePageRobots: Metadata["robots"] = {
  index: false,
  follow: false,
  googleBot: { index: false, follow: false },
};

export function privatePageMetadata(
  title: string,
  description?: string
): Metadata {
  return {
    title,
    ...(description ? { description } : {}),
    robots: privatePageRobots,
  };
}

/** Google Search Console verification via env (set GOOGLE_SITE_VERIFICATION in Vercel) */
export function getSiteVerification(): Metadata["verification"] {
  const google = process.env.GOOGLE_SITE_VERIFICATION;
  if (!google) return undefined;
  return { google };
}

/**
 * Strip locale prefix from a path
 */
function stripLocalePrefix(path: string, locale: string): string {
  return path.startsWith(`/${locale}`) ? path.slice(`/${locale}`.length) || "/" : path;
}

/**
 * Generate self-canonical and hreflang alternates for all locales.
 * Respects localePrefix: 'as-needed' — default locale (en) has no prefix.
 */
export function generateHreflangAlternates(
  path: string = "",
  explicitLocale?: string
): Metadata["alternates"] {
  const defaultLocale = routing.defaultLocale;

  // Detect locale from path if not explicitly provided
  let detectedLocale: string = explicitLocale || defaultLocale;
  let barePath = path;
  for (const loc of routing.locales) {
    if (path.startsWith(`/${loc}/`) || path === `/${loc}`) {
      if (!explicitLocale) detectedLocale = loc;
      barePath = stripLocalePrefix(path, loc);
      break;
    }
  }

  const normalizedBare = !barePath || barePath === "/" ? "" : barePath.startsWith("/") ? barePath : `/${barePath}`;

  // Self-canonical for the current locale
  const selfPath =
    detectedLocale === defaultLocale
      ? normalizedBare
      : `/${detectedLocale}${normalizedBare}`;

  const alternates: Metadata["alternates"] = {
    canonical: `${baseUrl}${selfPath}`,
    languages: {},
  };

  // Generate hreflang for each locale
  routing.locales.forEach((loc) => {
    const locPath = loc === defaultLocale ? normalizedBare : `/${loc}${normalizedBare}`;
    alternates.languages![localeToLanguage[loc] || loc] = `${baseUrl}${locPath}`;
  });

  // x-default points to the default locale URL (no prefix)
  alternates.languages!["x-default"] = `${baseUrl}${normalizedBare}`;

  return alternates;
}

/**
 * Generate metadata with self-canonical and hreflang for a specific page
 */
export function generatePageMetadata({
  locale,
  path,
  title,
  description,
  keywords,
  robots,
  canonicalBarePath,
  englishOnlyContent,
  openGraph,
  twitter,
}: {
  locale: string;
  path: string;
  title: string;
  description: string;
  keywords?: string;
  robots?: Metadata["robots"];
  /** Optional override for canonical bare path (e.g. consolidating duplicate country/city pages) */
  canonicalBarePath?: string;
  /** When true, content is English-only: canonical points to EN URL and non-EN hreflang alternates are omitted. */
  englishOnlyContent?: boolean;
  openGraph?: {
    title?: string;
    description?: string;
    images?: string[];
    type?: "website" | "article" | "profile";
  };
  twitter?: {
    card?: "summary" | "summary_large_image";
    title?: string;
    description?: string;
    images?: string[];
  };
}): Metadata {
  const barePath = path.startsWith(`/${locale}`)
    ? path.slice(`/${locale}`.length) || "/"
    : path;

  const targetBare = canonicalBarePath ?? barePath;
  const fullUrl = englishOnlyContent
    ? buildLocaleUrl(routing.defaultLocale, targetBare)
    : buildLocaleUrl(locale, targetBare);
  const alternates: Metadata["alternates"] = englishOnlyContent
    ? { canonical: fullUrl }
    : generateHreflangAlternates(targetBare, locale);
  const defaultOgImage = `${baseUrl}/opengraph-image`;

  return {
    metadataBase: new URL(baseUrl),
    title,
    description,
    keywords,
    ...(robots ? { robots } : {}),
    alternates,
    openGraph: {
      title: openGraph?.title || title,
      description: openGraph?.description || description,
      url: fullUrl,
      siteName: "Asia Night Life",
      locale: localeToLanguage[locale] || locale,
      type: openGraph?.type || "website",
      images:
        openGraph?.images && openGraph.images.length > 0
          ? openGraph.images
          : [{ url: defaultOgImage, width: 1200, height: 630, alt: "Asia Night Life" }],
    },
    twitter: {
      card: twitter?.card || "summary_large_image",
      title: twitter?.title || title,
      description: twitter?.description || description,
      images:
        twitter?.images && twitter.images.length > 0
          ? twitter.images
          : [defaultOgImage],
    },
  };
}

/**
 * Get all locale paths for a given path
 */
export function getAllLocalePaths(path: string): string[] {
  return routing.locales.map((locale) => {
    if (path.startsWith(`/${locale}`)) {
      return path;
    }
    return `/${locale}${path}`;
  });
}
