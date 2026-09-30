import { NextRequest, NextResponse } from "next/server";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { requireAuth } from "@/lib/auth/session";

/** Reset all votes for a DJ or all DJs */
export async function POST(request: NextRequest) {
  try {
    await requireAuth();
    const body = await request.json();
    const djId = body.dj_id ? parseInt(String(body.dj_id)) : null;
    const supabase = createAdminClient() || (await createClient());

    const deleteQuery = supabase.from("votes").delete();
    const { error } = djId
      ? await deleteQuery.eq("dj_id", djId)
      : await deleteQuery.gte("dj_id", 0);

    if (error) {
      return NextResponse.json({ error: "Failed to reset votes", details: error.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: djId ? `Votes reset for DJ #${djId}` : "All votes reset",
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error";
    if (message === "Unauthorized") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
