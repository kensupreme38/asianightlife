import { NextResponse } from "next/server";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { requireAuth } from "@/lib/auth/session";

const SAMPLE_REVIEWS = [
  {
    author: "Michael T.",
    rating: 5,
    review_date: "2026-01-15",
    review_text:
      "Booked through Asia Night Life — smooth process, great venue, exactly as described. WhatsApp concierge was super responsive.",
    source: "verified",
    status: "published",
  },
  {
    author: "Jason L.",
    rating: 5,
    review_date: "2025-12-08",
    review_text:
      "First time at a KTV in Singapore. ANL team helped with pricing and room selection. Will book again.",
    source: "verified",
    status: "published",
  },
  {
    author: "David K.",
    rating: 4,
    review_date: "2025-11-22",
    review_text:
      "Good experience overall. VIP room was clean and staff were friendly. Booking confirmation via WhatsApp was quick.",
    source: "telegram",
    status: "published",
  },
];

/** Seed global sample reviews (venue_slug null = shown on all venues as fallback) */
export async function POST() {
  try {
    await requireAuth();
    const supabase = createAdminClient() || (await createClient());

    const rows = SAMPLE_REVIEWS.map((r) => ({
      ...r,
      venue_slug: null,
      venue_id: null,
    }));

    const { data, error } = await supabase.from("venue_reviews").insert(rows).select();
    if (error) {
      return NextResponse.json({ error: "Import failed", details: error.message }, { status: 500 });
    }

    return NextResponse.json({ imported: data?.length || 0 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error";
    if (message === "Unauthorized") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
