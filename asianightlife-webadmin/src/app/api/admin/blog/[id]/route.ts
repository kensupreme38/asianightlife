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

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAuth();
    const { id } = await params;
    const body = await request.json();

    const supabase = createAdminClient() || (await createClient());

    const { data: currentPost } = await supabase
      .from("blog_posts")
      .select("id,title,slug")
      .eq("id", id)
      .single();

    if (!currentPost) {
      return NextResponse.json({ error: "Blog post not found" }, { status: 404 });
    }

    const nextSlug = body.slug || (body.title ? generateSlug(body.title) : currentPost.slug);
    if (nextSlug && nextSlug !== currentPost.slug) {
      const { data: sameSlugPost } = await supabase
        .from("blog_posts")
        .select("id")
        .eq("slug", nextSlug)
        .neq("id", id)
        .single();

      if (sameSlugPost) {
        return NextResponse.json({ error: "Slug already exists" }, { status: 400 });
      }
    }

    const updateData: Record<string, any> = {};
    const keys = [
      "title",
      "description",
      "category",
      "read_time",
      "published_at",
      "cover_image",
      "cover_image_alt",
      "author",
      "content",
      "related_city_slug",
      "status",
    ];

    keys.forEach((key) => {
      if (body[key] === undefined) return;
      updateData[key] = body[key] || null;
    });

    if (body.keywords !== undefined) {
      updateData.keywords = normalizeKeywords(body.keywords);
    }

    updateData.slug = nextSlug;
    updateData.updated_at = new Date().toISOString();

    const { data, error } = await supabase
      .from("blog_posts")
      .update(updateData)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: "Failed to update blog post", details: error.message }, { status: 500 });
    }

    return NextResponse.json(data);
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAuth();
    const { id } = await params;

    const supabase = createAdminClient() || (await createClient());
    const { error } = await supabase.from("blog_posts").delete().eq("id", id);

    if (error) {
      return NextResponse.json({ error: "Failed to delete blog post" }, { status: 500 });
    }

    return NextResponse.json({ success: true, deletedId: id });
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
