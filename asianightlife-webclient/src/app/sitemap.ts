import { EXCLUDE_DUPLICATE_VENUES } from "@/lib/duplicate-venues";
import type { MetadataRoute } from "next";
import { CITIES } from "@/lib/cities";
import { COUNTRIES } from "@/lib/countries";
import { CATEGORY_SLUGS } from "@/lib/categories";
import { GUIDE_SLUGS } from "@/lib/guides";
import { getGuideAvailableLocales } from "@/lib/guides-i18n";
import { fetchPublishedBlogPosts } from "@/lib/blog-db";
import { BLOG_POSTS } from "@/lib/blog";
import { getBlogAvailableLocales } from "@/lib/blog-i18n";
import { TRAVEL_SLUGS } from "@/lib/travel-packages";
import { getTripAvailableLocales } from "@/lib/trips-i18n";
import { getVenueUrl } from "@/lib/venue-url";
import { getAvailableVenueLocales, parseDescriptionI18n } from "@/lib/venue-server";
import { routing } from "@/i18n/routing";
import { SITE_URL } from "@/lib/seo";
import { createVenuesReader } from "@/utils/supabase/venues-reader";
import { fetchVenueCountsSummary } from "@/lib/venues-server-list";

export const dynamic = "force-dynamic";

const locales = routing.locales;
const defaultLocale = routing.defaultLocale;

function localeUrl(locale: string, path: string): string {
  const bare = path.startsWith("/") ? path : `/${path}`;
  if (locale === defaultLocale) return `${SITE_URL}${bare === "/" ? "" : bare}`;
  return `${SITE_URL}/${locale}${bare === "/" ? "" : bare}`;
}

type SitemapEntryInput = { path: string; lastModified?: Date; locales?: string[] };

async function collectVenuePaths(): Promise<SitemapEntryInput[]> {
  const seen = new Set<string>();
  const entries: SitemapEntryInput[] = [];

  try {
    const supabase = await createVenuesReader();
    const { data: venues } = await supabase
      .from("venues")
      .select("slug, name, country, address, updated_at, created_at, description_i18n")
      .eq("status", "active")
      .or(EXCLUDE_DUPLICATE_VENUES);

    for (const venue of venues ?? []) {
      const path = getVenueUrl({
        slug: venue.slug ? String(venue.slug) : undefined,
        name: String(venue.name ?? ""),
        country: venue.country ? String(venue.country) : "",
        address: String(venue.address ?? ""),
      });
      if (seen.has(path)) continue;
      seen.add(path);
      const ts = venue.updated_at ?? venue.created_at;
      const availableLocales = getAvailableVenueLocales(parseDescriptionI18n(venue.description_i18n));
      entries.push({
        path,
        lastModified: ts ? new Date(ts) : undefined,
        locales: availableLocales,
      });
    }
  } catch {
    // Continue
  }

  return entries;
}

async function collectBlogPaths(): Promise<SitemapEntryInput[]> {
  const bySlug = new Map<string, Date | undefined>();
  for (const post of BLOG_POSTS) {
    const timestamp = post.updatedAt || post.publishedAt;
    const d = timestamp ? new Date(timestamp) : undefined;
    bySlug.set(post.slug, d && !Number.isNaN(d.getTime()) ? d : undefined);
  }
  try {
    const posts = await fetchPublishedBlogPosts();
    for (const post of posts) {
      const timestamp = post.updatedAt || post.publishedAt;
      const d = timestamp ? new Date(timestamp) : undefined;
      bySlug.set(post.slug, d && !Number.isNaN(d.getTime()) ? d : bySlug.get(post.slug));
    }
  } catch {
    // Fallback to static BLOG_POSTS dates
  }
  return Array.from(bySlug.entries()).map(([slug, lastModified]) => ({
    path: `/blog/${slug}`,
    lastModified,
    locales: getBlogAvailableLocales(slug),
  }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [];
  const buildDate = new Date();

  const summary = await fetchVenueCountsSummary();
  const countsByCountry = summary.byCountry;
  const countsByCity = summary.byCitySlug;

  // Exclude 0-venue countries and /countries/singapore (canonical is /singapore-nightlife)
  const activeCountrySlugs = COUNTRIES.filter(
    (c) => c.slug !== "singapore" && (countsByCountry[c.id] ?? 0) > 0
  ).map((c) => c.slug);

  // Exclude 0-venue cities (e.g. Kuching, Kota Kinabalu, Johor Bahru)
  const activeCitySlugs = CITIES.filter(
    (c) => (countsByCity[c.slug] ?? 0) > 0
  ).map((c) => c.slug);

  // Pages with translated UI/SEO content across all 8 locales
  const localizedPaths = [
    "",
    "/book",
    "/guides",
    "/blog",
    "/trips",
    "/dj",
    "/about",
    "/contact",
    "/terms",
    "/privacy",
    "/booking-policy",
    ...activeCitySlugs.map((s) => `/${s}`),
    ...activeCountrySlugs.map((s) => `/countries/${s}`),
    ...CATEGORY_SLUGS.map((s) => `/categories/${s}`),
  ];

  for (const locale of locales) {
    for (const path of localizedPaths) {
      entries.push({
        url: localeUrl(locale, path),
        lastModified: buildDate,
        changeFrequency: path === "" ? "daily" : "weekly",
        priority: path === "" ? 1.0 : path.includes("nightlife") ? 0.9 : 0.7,
      });
    }
  }

  // Guides: emit localized URLs only for locales with real translations
  for (const slug of GUIDE_SLUGS) {
    const guideLocales = getGuideAvailableLocales(slug);
    for (const loc of guideLocales) {
      entries.push({
        url: localeUrl(loc, `/guides/${slug}`),
        lastModified: new Date(slug === "singapore-ktv-guide" ? "2027-01-01" : "2026-06-19"),
        changeFrequency: "monthly",
        priority: 0.75,
      });
    }
  }

  // Trips: emit localized URLs only for locales with real translations
  for (const slug of TRAVEL_SLUGS) {
    for (const loc of getTripAvailableLocales(slug)) {
      entries.push({
        url: localeUrl(loc, `/trips/${slug}`),
        lastModified: new Date("2026-12-31"),
        changeFrequency: "monthly",
        priority: 0.7,
      });
    }
  }

  // Venues: emit localized URLs only for locales where description_i18n has real content
  const venuePaths = await collectVenuePaths();
  for (const { path, lastModified, locales: vLocales } of venuePaths) {
    for (const loc of vLocales ?? [defaultLocale]) {
      entries.push({
        url: localeUrl(loc, path),
        lastModified: lastModified ?? buildDate,
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }
  }

  // Blog posts: emit localized URLs only for locales with real translations
  const blogPaths = await collectBlogPaths();
  for (const { path, lastModified, locales: bLocales } of blogPaths) {
    for (const loc of bLocales ?? [defaultLocale]) {
      entries.push({
        url: localeUrl(loc, path),
        lastModified: lastModified ?? buildDate,
        changeFrequency: "weekly",
        priority: 0.75,
      });
    }
  }

  try {
    const supabase = await createVenuesReader();
    const { data: djs } = await supabase
      .from("djs")
      .select("id, updated_at, created_at")
      .eq("is_active", true)
      .eq("status", "active");

    for (const dj of djs ?? []) {
      const ts = dj.updated_at ?? dj.created_at;
      for (const locale of locales) {
        entries.push({
          url: localeUrl(locale, `/dj/${dj.id}`),
          lastModified: ts ? new Date(ts) : buildDate,
          changeFrequency: "weekly",
          priority: 0.6,
        });
      }
    }
  } catch {
    // Continue without DJ entries
  }

  return entries;
}
