import { NextRequest, NextResponse } from "next/server";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { requireAuth } from "@/lib/auth/session";

const CONCIERGE_KEYS = [
  "concierge_gemini_prompt",
  "concierge_custom_rules",
  "concierge_gemini_enabled",
] as const;

export async function GET() {
  try {
    await requireAuth();
    const supabase = createAdminClient() || (await createClient());

    const { data, error } = await supabase
      .from("site_settings")
      .select("key, value, description, updated_at")
      .in("key", [...CONCIERGE_KEYS]);

    if (error) {
      return NextResponse.json({ error: "Failed to fetch settings", details: error.message }, { status: 500 });
    }

    const settings: Record<string, unknown> = {};
    for (const row of data || []) {
      settings[row.key] = row.value;
    }

    return NextResponse.json({
      gemini_prompt: settings.concierge_gemini_prompt ?? "",
      custom_rules: settings.concierge_custom_rules ?? [],
      gemini_enabled: settings.concierge_gemini_enabled ?? true,
      updated_at: data?.[0]?.updated_at,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error";
    if (message === "Unauthorized") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    await requireAuth();
    const body = await request.json();
    const supabase = createAdminClient() || (await createClient());
    const now = new Date().toISOString();

    const upserts = [
      {
        key: "concierge_gemini_prompt",
        value: body.gemini_prompt ?? "",
        description: "Override Gemini system prompt",
        updated_at: now,
      },
      {
        key: "concierge_custom_rules",
        value: body.custom_rules ?? [],
        description: "Fallback rules array",
        updated_at: now,
      },
      {
        key: "concierge_gemini_enabled",
        value: body.gemini_enabled !== false,
        description: "Enable Gemini",
        updated_at: now,
      },
    ];

    for (const row of upserts) {
      const { error } = await supabase.from("site_settings").upsert(row, { onConflict: "key" });
      if (error) {
        return NextResponse.json({ error: "Failed to save settings", details: error.message }, { status: 500 });
      }
    }

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error";
    if (message === "Unauthorized") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
