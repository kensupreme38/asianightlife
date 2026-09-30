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
    const djId = searchParams.get("dj_id") || "";

    const supabase = createAdminClient() || (await createClient());

    let query = supabase.from("votes").select("*", { count: "exact" });
    if (djId) query = query.eq("dj_id", parseInt(djId));

    const from = (page - 1) * limit;
    const { data: votes, error, count } = await query
      .order("created_at", { ascending: false })
      .range(from, from + limit - 1);

    if (error) {
      return NextResponse.json({ error: "Failed to fetch votes", details: error.message }, { status: 500 });
    }

    const djIds = [...new Set((votes || []).map((v: { dj_id: number }) => v.dj_id))];
    const { data: djs } = djIds.length
      ? await supabase.from("djs").select("id, name").in("id", djIds)
      : { data: [] };

    const djMap = new Map((djs || []).map((d: { id: number; name: string }) => [d.id, d.name]));

    let enriched = (votes || []).map((v: { id: string; dj_id: number; user_id: string; created_at: string }) => ({
      ...v,
      dj_name: djMap.get(v.dj_id) || `DJ #${v.dj_id}`,
    }));

    if (search) {
      const q = search.toLowerCase();
      enriched = enriched.filter(
        (v) =>
          v.dj_name?.toLowerCase().includes(q) ||
          v.user_id?.toLowerCase().includes(q)
      );
    }

    return NextResponse.json({ data: enriched, total: count || 0, page, limit });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error";
    if (message === "Unauthorized") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
