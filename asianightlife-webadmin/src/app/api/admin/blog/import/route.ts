import { NextResponse } from "next/server";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { requireAuth } from "@/lib/auth/session";

type RawBlogPost = {
  slug?: string;
  title?: string;
  description?: string;
  keywords?: string[];
  category?: string;
  readTime?: string;
  publishedAt?: string;
  coverImage?: string;
  coverImageAlt?: string;
  author?: string;
  content?: string;
  relatedCitySlug?: string;
};

type NormalizedBlogPost = {
  slug: string;
  title: string;
  description: string;
  keywords: string[];
  category: string;
  read_time: string | null;
  published_at: string | null;
  cover_image: string | null;
  cover_image_alt: string | null;
  author: string | null;
  content: string;
  related_city_slug: string | null;
  status: string;
};

function stripTypeScriptForEval(source: string): string {
  let s = source;
  s = s.replace(/export\s+interface\s+\w+\s*\{[\s\S]*?\n\}/g, "");
  s = s.replace(/\bas\s+const\b/g, "");
  s = s.replace(/\bexport\s+/g, "");
  s = s.replace(/const\s+BLOG_POSTS\s*:\s*[^=]+=/g, "const BLOG_POSTS =");
  s = s.replace(
    /function\s+getBlogPostBySlug\s*\(\s*slug\s*:\s*string\s*\)\s*:\s*BlogPost\s*\|\s*undefined/g,
    "function getBlogPostBySlug(slug)"
  );
  s = s.replace(
    /function\s+getRelatedBlogPosts\s*\(\s*slug\s*:\s*string\s*,\s*limit\s*=\s*3\s*\)\s*:\s*BlogPost\[\]/g,
    "function getRelatedBlogPosts(slug, limit = 3)"
  );
  return s;
}

async function loadRawData(): Promise<RawBlogPost[]> {
  const dataFile = path.resolve(process.cwd(), "../asianightlife-webclient/src/lib/blog.ts");
  const source = await readFile(dataFile, "utf-8");
  const executableSource = stripTypeScriptForEval(source);
  const loader = new Function(`${executableSource}\nreturn BLOG_POSTS;`);
  const loaded = loader();

  if (!Array.isArray(loaded)) {
    throw new Error("Invalid BLOG_POSTS format");
  }

  return loaded as RawBlogPost[];
}

function normalizePost(item: RawBlogPost): NormalizedBlogPost | null {
  if (typeof item.slug !== "string" || !item.slug.trim()) return null;
  if (typeof item.title !== "string" || !item.title.trim()) return null;

  return {
    slug: item.slug.trim(),
    title: item.title.trim(),
    description: item.description?.trim() || "",
    keywords: Array.isArray(item.keywords) ? item.keywords.filter((k) => typeof k === "string" && k.trim()) : [],
    category: item.category?.trim() || "tips",
    read_time: item.readTime?.trim() || null,
    published_at: item.publishedAt?.trim() || null,
    cover_image: item.coverImage?.trim() || null,
    cover_image_alt: item.coverImageAlt?.trim() || null,
    author: item.author?.trim() || "Asia Night Life Editorial",
    content: item.content?.trim() || "",
    related_city_slug: item.relatedCitySlug?.trim() || null,
    status: "published",
  };
}

export async function POST() {
  try {
    await requireAuth();

    const rawPosts = await loadRawData();
    const supabase = createAdminClient() || (await createClient());
    const normalizedRows = rawPosts.map(normalizePost).filter((item): item is NormalizedBlogPost => item !== null);

    const { data: existingRows, error: existingError } = await supabase
      .from("blog_posts")
      .select("id,slug");

    if (existingError) {
      return NextResponse.json({ error: "Failed to read existing blog posts", details: existingError.message }, { status: 500 });
    }

    const existingBySlug = new Map<string, { id: string }>();
    (existingRows || []).forEach((row: any) => {
      if (row.slug) {
        existingBySlug.set(String(row.slug).trim(), { id: String(row.id) });
      }
    });

    const updates: Array<Promise<any>> = [];
    const inserts: NormalizedBlogPost[] = [];

    for (const row of normalizedRows) {
      const existing = existingBySlug.get(row.slug);
      if (existing?.id) {
        updates.push(
          supabase
            .from("blog_posts")
            .update({
              ...row,
              updated_at: new Date().toISOString(),
            })
            .eq("id", existing.id)
        );
        continue;
      }
      inserts.push(row);
    }

    if (updates.length > 0) {
      const updateResults = await Promise.all(updates);
      const failedUpdate = updateResults.find((result) => result.error);
      if (failedUpdate?.error) {
        return NextResponse.json(
          { error: "Failed to update existing blog posts", details: failedUpdate.error.message },
          { status: 500 }
        );
      }
    }

    if (inserts.length > 0) {
      const { error: insertError } = await supabase.from("blog_posts").insert(inserts);
      if (insertError) {
        return NextResponse.json({ error: "Failed to insert blog posts", details: insertError.message }, { status: 500 });
      }
    }

    return NextResponse.json({
      success: true,
      imported: normalizedRows.length,
      updatedRows: updates.length,
      insertedRows: inserts.length,
    });
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
