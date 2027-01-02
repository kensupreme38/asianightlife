import { type NextRequest, NextResponse } from "next/server";
import { updateSession } from "@/utils/supabase/middleware";
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";
import { splitLocalePath } from "@/lib/auth-redirect";

const intlMiddleware = createMiddleware(routing);

function isProtectedPath(pathname: string): boolean {
  const { pathWithoutLocale } = splitLocalePath(pathname);
  return (
    pathWithoutLocale.startsWith("/employee") ||
    pathWithoutLocale.startsWith("/dj/profile") ||
    pathWithoutLocale.startsWith("/auth") ||
    pathWithoutLocale === "/login"
  );
}

function withStagingNoindex(res: NextResponse): NextResponse {
  if (process.env.STAGING_NOINDEX === "true") {
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
  }
  return res;
}

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Skip middleware for static metadata / PWA / GEO files
  if (
    pathname.startsWith("/media/") ||
    pathname === "/sitemap.xml" ||
    pathname === "/robots.txt" ||
    pathname === "/sw.js" ||
    pathname === "/manifest.json" ||
    pathname === "/llms.txt" ||
    pathname === "/llms-full.txt" ||
    pathname === "/opengraph-image" ||
    pathname === "/twitter-image"
  ) {
    return withStagingNoindex(NextResponse.next());
  }

  // Skip locale prefixing for /auth routes (OAuth callbacks don't need locale)
  if (pathname.startsWith("/auth")) {
    return updateSession(request);
  }

  // Redirect ?page=N on listing routes to static ISR /page/N routes (308) when no filter/search params
  const pageParam = request.nextUrl.searchParams.get("page");
  if (
    pageParam &&
    /^\d+$/.test(pageParam) &&
    !request.nextUrl.searchParams.has("q") &&
    !request.nextUrl.searchParams.has("country") &&
    !request.nextUrl.searchParams.has("city") &&
    !request.nextUrl.searchParams.has("type") &&
    !pathname.includes("/page/")
  ) {
    const pageNum = parseInt(pageParam, 10);
    const cleanPath = pathname.replace(/\/$/, "");
    const bare = cleanPath.replace(/^\/(en|vi|zh|id|ja|ko|ru|th)(?=\/|$)/, "");
    const isPaginatedListing =
      bare === "" ||
      /^\/[a-z0-9-]+-nightlife$/.test(bare) ||
      /^\/countries\/[a-z0-9-]+$/.test(bare) ||
      /^\/categories\/[a-z0-9-]+$/.test(bare);
    if (isPaginatedListing && pageNum >= 1) {
      const targetUrl = request.nextUrl.clone();
      targetUrl.searchParams.delete("page");
      targetUrl.pathname =
        pageNum === 1 ? (cleanPath || "/") : `${cleanPath}/page/${pageNum}`;
      return withStagingNoindex(NextResponse.redirect(targetUrl, 308));
    }
  }

  // Handle i18n routing first
  const intlResponse = intlMiddleware(request);

  // If intl middleware returns a redirect (307/308), use it immediately
  if (intlResponse && (intlResponse.status === 307 || intlResponse.status === 308)) {
    return withStagingNoindex(intlResponse);
  }

  // Only run Supabase session refresh on protected routes or when user has an auth cookie.
  // Skipping on anonymous public page requests avoids unnecessary DB roundtrips and allows caching.
  const hasSupabaseCookie = request.cookies
    .getAll()
    .some((c) => c.name.startsWith("sb-"));

  if (!hasSupabaseCookie && !isProtectedPath(pathname)) {
    return withStagingNoindex(intlResponse ?? NextResponse.next());
  }

  const supabaseResponse = await updateSession(request);

  // Propagate intl headers (rewrite, locale, etc.) onto the Supabase response
  if (intlResponse) {
    intlResponse.headers.forEach((value, key) => {
      supabaseResponse.headers.set(key, value);
    });
  }

  return withStagingNoindex(supabaseResponse);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon\.ico|api|media/|sitemap\.xml|robots\.txt|sw\.js|manifest\.json|llms\.txt|llms-full\.txt|opengraph-image|twitter-image|.*\.(?:svg|png|jpg|jpeg|gif|webp|ico|js|json|txt|xml)$).*)",
  ],
};
