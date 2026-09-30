import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const supabase = await createClient();
    const { data, error } = await supabase
      .from("bookings")
      .insert({
        full_name: body.full_name || null,
        phone: body.phone || null,
        city_name: body.city_name || null,
        city_slug: body.city_slug || null,
        venue_id: body.venue_id || null,
        venue_name: body.venue_name || null,
        booking_date: body.booking_date || null,
        booking_time: body.booking_time || null,
        pax: body.pax ? parseInt(String(body.pax)) : null,
        referral_code: body.referral_code || null,
        status: "pending",
        whatsapp_sent: body.whatsapp_sent === true,
      })
      .select("id")
      .single();

    if (error) {
      if (process.env.NODE_ENV === "development") {
        console.error("[POST /api/bookings]", error.message);
      }
      return NextResponse.json({ error: "Failed to save booking" }, { status: 500 });
    }

    return NextResponse.json({ success: true, id: data?.id }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to save booking" }, { status: 500 });
  }
}
