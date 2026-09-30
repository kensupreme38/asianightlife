import { NextRequest, NextResponse } from "next/server";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { requireAuth } from "@/lib/auth/session";

export async function GET(request: NextRequest) {
  try {
    await requireAuth();
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const search = searchParams.get("search") || "";
    const status = searchParams.get("status") || "";
    const venueSlug = searchParams.get("venue_slug") || "";

    const supabase = createAdminClient() || (await createClient());
    let query = supabase.from("venue_reviews").select("*", { count: "exact" });

    if (search) {
      query = query.or(
        `author.ilike.%${search}%,review_text.ilike.%${search}%,venue_slug.ilike.%${search}%`
      );
    }
    if (status) query = query.eq("status", status);
    if (venueSlug) query = query.eq("venue_slug", venueSlug);

    const from = (page - 1) * limit;
    const { data, error, count } = await query
      .order("created_at", { ascending: false })
      .range(from, from + limit - 1);

    if (error) {
      return NextResponse.json({ error: "Failed to fetch reviews", details: error.message }, { status: 500 });
    }

    return NextResponse.json({ data: data || [], total: count || 0, page, limit });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error";
    if (message === "Unauthorized") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAuth();
    const body = await request.json();
    const supabase = createAdminClient() || (await createClient());

    const { data, error } = await supabase
      .from("venue_reviews")
      .insert({
        venue_id: body.venue_id || null,
        venue_slug: body.venue_slug || null,
        author: body.author,
        rating: body.rating,
        review_text: body.review_text,
        source: body.source || "verified",
        status: body.status || "published",
        review_date: body.review_date || new Date().toISOString().split("T")[0],
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: "Failed to create review", details: error.message }, { status: 500 });
    }

    return NextResponse.json(data, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error";
    if (message === "Unauthorized") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
