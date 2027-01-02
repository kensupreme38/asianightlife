import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { routing } from "@/i18n/routing";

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

    return NextResponse.json({ ok: true, revalidated, locales: routing.locales.length });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Revalidate failed" },
      { status: 500 }
    );
  }
}
