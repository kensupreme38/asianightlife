import { EXCLUDE_DUPLICATE_VENUES } from "@/lib/duplicate-venues";
import type { MetadataRoute } from "next";
import { CITIES } from "@/lib/cities";
import { COUNTRIES } from "@/lib/countries";
import { CATEGORY_SLUGS } from "@/lib/categories";
import { GUIDE_SLUGS } from "@/lib/guides";
import { fetchPublishedBlogPosts } from "@/lib/blog-db";
import { BLOG_POSTS } from "@/lib/blog";
import { TRAVEL_SLUGS } from "@/lib/travel-packages";
import { getVenueUrl } from "@/lib/venue-url";
import { routing } from "@/i18n/routing";
import { SITE_URL } from "@/lib/seo";
import { createVenuesReader } from "@/utils/supabase/venues-reader";
import { fetchVenueCountsSummary } from "@/lib/venues-server-list";

const locales = routing.locales;
const defaultLocale = routing.defaultLocale;

function localeUrl(locale: string, path: string): string {
  const bare = path.startsWith("/") ? path : `/${path}`;
  if (locale === defaultLocale) return `${SITE_URL}${bare === "/" ? "" : bare}`;
  return `${SITE_URL}/${locale}${bare === "/" ? "" : bare}`;
}

type SitemapEntryInput = { path: string; lastModified?: Date };

async function collectVenuePaths(): Promise<SitemapEntryInput[]> {
  const seen = new Set<string>();
  const entries: SitemapEntryInput[] = [];

  try {
    const supabase = await createVenuesReader();
    const { data: venues } = await supabase
      .from("venues")
      .select("slug, name, country, address, updated_at, created_at")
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
      entries.push({
        path,
        lastModified: ts ? new Date(ts) : undefined,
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

  // English-only long-form content (guides, trips, blog posts, venue detail pages):
  // emit defaultLocale (en) only until localized translations exist.
  for (const slug of GUIDE_SLUGS) {
    entries.push({
      url: localeUrl(defaultLocale, `/guides/${slug}`),
      lastModified: new Date(slug === "singapore-ktv-guide" ? "2027-01-01" : "2026-06-19"),
      changeFrequency: "monthly",
      priority: 0.75,
    });
  }

  for (const slug of TRAVEL_SLUGS) {
    entries.push({
      url: localeUrl(defaultLocale, `/trips/${slug}`),
      lastModified: new Date("2026-12-31"),
      changeFrequency: "monthly",
      priority: 0.7,
    });
  }

  const venuePaths = await collectVenuePaths();
  for (const { path, lastModified } of venuePaths) {
    entries.push({
      url: localeUrl(defaultLocale, path),
      lastModified: lastModified ?? buildDate,
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }

  const blogPaths = await collectBlogPaths();
  for (const { path, lastModified } of blogPaths) {
    entries.push({
      url: localeUrl(defaultLocale, path),
      lastModified: lastModified ?? buildDate,
      changeFrequency: "weekly",
      priority: 0.75,
    });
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
