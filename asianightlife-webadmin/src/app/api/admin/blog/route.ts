import { NextRequest, NextResponse } from "next/server";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { requireAuth } from "@/lib/auth/session";
import { generateSlug } from "@/lib/slug-utils";

function normalizeKeywords(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
  }

  if (typeof value === "string") {
    return value
      .split(/[,\n]/)
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
}

export async function GET(request: NextRequest) {
  try {
    await requireAuth();

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const search = searchParams.get("search") || "";

    const supabase = createAdminClient() || (await createClient());
    let query = supabase.from("blog_posts").select("*", { count: "exact" });

    if (search) {
      query = query.or(
        `title.ilike.%${search}%,slug.ilike.%${search}%,description.ilike.%${search}%,author.ilike.%${search}%`
      );
    }

    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const { data, error, count } = await query
      .order("created_at", { ascending: false })
      .range(from, to);

    if (error) {
      return NextResponse.json({ error: "Failed to fetch blog posts" }, { status: 500 });
    }

    return NextResponse.json({
      data: data || [],
      total: count || 0,
      page,
      limit,
    });
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAuth();

    const body = await request.json();
    const {
      title,
      description,
      keywords,
      category,
      read_time,
      published_at,
      cover_image,
      cover_image_alt,
      author,
      content,
      related_city_slug,
      status,
    } = body;

    if (!title) {
      return NextResponse.json({ error: "Blog title is required" }, { status: 400 });
    }

    const slug = body.slug || generateSlug(title);
    const supabase = createAdminClient() || (await createClient());

    const { data: existingSlug } = await supabase.from("blog_posts").select("id").eq("slug", slug).single();
    if (existingSlug) {
      return NextResponse.json({ error: "Slug already exists" }, { status: 400 });
    }

    const { data, error } = await supabase
      .from("blog_posts")
      .insert({
        title,
        slug,
        description: description || "",
        keywords: normalizeKeywords(keywords),
        category: category || "tips",
        read_time: read_time || null,
        published_at: published_at || null,
        cover_image: cover_image || null,
        cover_image_alt: cover_image_alt || null,
        author: author || "Asia Night Life Editorial",
        content: content || "",
        related_city_slug: related_city_slug || null,
        status: status || "draft",
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: "Failed to create blog post", details: error.message }, { status: 500 });
    }

    return NextResponse.json(data, { status: 201 });
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
