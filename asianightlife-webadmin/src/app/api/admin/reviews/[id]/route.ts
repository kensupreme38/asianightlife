import { NextRequest, NextResponse } from "next/server";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { requireAuth } from "@/lib/auth/session";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAuth();
    const { id } = await params;
    const body = await request.json();
    const supabase = createAdminClient() || (await createClient());

    const updateData: Record<string, unknown> = { updated_at: new Date().toISOString() };
    const fields = [
      "venue_id", "venue_slug", "author", "rating", "review_text",
      "source", "status", "review_date",
    ] as const;

    for (const field of fields) {
      if (body[field] !== undefined) updateData[field] = body[field] || null;
    }

    const { data, error } = await supabase
      .from("venue_reviews")
      .update(updateData)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: "Failed to update review", details: error.message }, { status: 500 });
    }

    return NextResponse.json(data);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error";
    if (message === "Unauthorized") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAuth();
    const { id } = await params;
    const supabase = createAdminClient() || (await createClient());

    const { error } = await supabase.from("venue_reviews").delete().eq("id", id);
    if (error) {
      return NextResponse.json({ error: "Failed to delete review", details: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error";
    if (message === "Unauthorized") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
