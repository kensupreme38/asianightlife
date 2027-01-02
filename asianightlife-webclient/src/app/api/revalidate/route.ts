import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { routing } from "@/i18n/routing";
import { getD1 } from "@/lib/d1/client";

export async function POST(request: NextRequest) {
  const expected = process.env.REVALIDATE_SECRET;
  const provided = request.headers.get("x-revalidate-secret");
  if (!expected || provided !== expected) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json().catch(() => ({}));
    const paths: string[] = Array.isArray(body.paths) ? body.paths : [];
    const slug: string | undefined = typeof body.slug === "string" ? body.slug : undefined;

    const revalidated: string[] = [];
    for (const p of paths) {
      if (typeof p === "string" && p.startsWith("/")) {
        revalidatePath(p);
        revalidated.push(p);
      }
    }

    if (slug) {
      revalidatePath("/", "layout");
      revalidated.push("/ (layout)");
    } else if (revalidated.length === 0) {
      revalidatePath("/", "layout");
      revalidated.push("/ (layout)");
    }

    revalidatePath("/sitemap.xml");
    revalidated.push("/sitemap.xml");

    let purgedCache = "none";
    try {
      const db = await getD1();
      if (slug) {
        // Delete edited venue across all 8 locales so next request immediately renders fresh data
        await db.prepare("DELETE FROM page_cache WHERE cache_key LIKE ?").bind(`%/${slug}`).run();
        // Mark listing/home/sitemap entries stale so visitors get instant SWR response + background refresh
        await db
          .prepare(
            "UPDATE page_cache SET is_stale = 1 WHERE cache_key IN ('/', '/vi', '/zh', '/id', '/ja', '/ko', '/ru', '/th', '/sitemap.xml') OR cache_key LIKE '%-nightlife%' OR cache_key LIKE '/countries/%' OR cache_key LIKE '/categories/%'"
          )
          .run();
        purgedCache = `slug:${slug}+swr-listings`;
      } else if (paths.length > 0) {
        for (const p of paths) {
          await db.prepare("DELETE FROM page_cache WHERE cache_key = ?").bind(p).run();
        }
        await db.prepare("UPDATE page_cache SET is_stale = 1 WHERE cache_key = '/sitemap.xml'").run();
        purgedCache = `paths:${paths.length}`;
      } else {
        await db.prepare("UPDATE page_cache SET is_stale = 1").run();
        purgedCache = "swr-all";
      }
    } catch (e) {
      purgedCache = `error:${e instanceof Error ? e.message : String(e)}`;
    }

    return NextResponse.json({ ok: true, revalidated, purgedCache, locales: routing.locales.length });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Revalidate failed" },
      { status: 500 }
    );
  }
}
