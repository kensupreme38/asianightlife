import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const venueSlug = searchParams.get("venue_slug") || "";

    const supabase = await createClient();
    let query = supabase
      .from("venue_reviews")
      .select("id, author, rating, review_text, source, review_date, venue_slug")
      .eq("status", "published")
      .order("review_date", { ascending: false });

    if (venueSlug) {
      query = query.or(`venue_slug.eq.${venueSlug},venue_slug.is.null`);
    }

    const { data, error } = await query.limit(20);

    if (error) {
      return NextResponse.json({ reviews: [] });
    }

    const reviews = (data || []).map((r) => ({
      id: r.id,
      author: r.author,
      rating: r.rating,
      text: r.review_text,
      source: r.source,
      date: r.review_date,
    }));

    return NextResponse.json({ reviews });
  } catch {
    return NextResponse.json({ reviews: [] });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { venue_slug, author, rating, review_text } = body;

    if (!review_text?.trim() || !author?.trim()) {
      return NextResponse.json({ error: "Author and review text required" }, { status: 400 });
    }

    const supabase = await createClient();
    const { data, error } = await supabase
      .from("venue_reviews")
      .insert({
        venue_slug: venue_slug || null,
        author: author.trim().slice(0, 100),
        rating: Math.min(5, Math.max(1, Number(rating) || 5)),
        review_text: review_text.trim().slice(0, 2000),
        source: "user",
        status: "pending",
        review_date: new Date().toISOString().split("T")[0],
      })
      .select("id")
      .single();

    if (error) {
      return NextResponse.json({ error: "Failed to submit review" }, { status: 500 });
    }

    return NextResponse.json({ success: true, id: data?.id }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to submit review" }, { status: 500 });
  }
}
