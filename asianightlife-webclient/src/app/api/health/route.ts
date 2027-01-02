import { NextResponse } from "next/server";
import { createVenuesReader } from "@/utils/supabase/venues-reader";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const maxDuration = 15;

const noStoreHeaders = {
  "Cache-Control": "no-store, no-cache, must-revalidate",
};

function json(body: Record<string, unknown>, status: number) {
  return NextResponse.json(body, { status, headers: noStoreHeaders });
}

export async function GET() {
  const startedAt = Date.now();

  try {
    const supabase = await createVenuesReader();
    const { error } = await supabase.from("venues").select("id").limit(1).maybeSingle();

    if (error) {
      return json(
        {
          ok: false,
          status: "degraded",
          database: "d1", d1: "error",
          error: error.message,
          latencyMs: Date.now() - startedAt,
          timestamp: new Date().toISOString(),
        },
        503
      );
    }

    return json(
      {
        ok: true,
        status: "ok",
        database: "d1", d1: "ok",
        latencyMs: Date.now() - startedAt,
        timestamp: new Date().toISOString(),
      },
      200
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return json(
      {
        ok: false,
        status: "error",
        database: "d1", d1: "unreachable",
        error: message,
        latencyMs: Date.now() - startedAt,
        timestamp: new Date().toISOString(),
      },
      503
    );
  }
}

export async function HEAD() {
  const response = await GET();
  return new NextResponse(null, {
    status: response.status,
    headers: noStoreHeaders,
  });
}
