import { DashboardLayout } from "@/components/dashboard/dashboard-layout";
import { BookingsTable } from "@/components/dashboard/tables/bookings-table";
import { createClient } from "@/lib/supabase/server";
import type { Booking } from "@/lib/types";

export default async function BookingsPage() {
  const supabase = await createClient();
  const { data, count } = await supabase
    .from("bookings")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(0, 9);

  const initialData: Booking[] = (data || []).map((b) => ({
    id: String(b.id),
    full_name: b.full_name,
    phone: b.phone,
    city_name: b.city_name,
    city_slug: b.city_slug,
    venue_id: b.venue_id ? String(b.venue_id) : undefined,
    venue_name: b.venue_name,
    booking_date: b.booking_date,
    booking_time: b.booking_time,
    pax: b.pax,
    referral_code: b.referral_code,
    status: b.status,
    whatsapp_sent: b.whatsapp_sent,
    notes: b.notes,
    created_at: b.created_at,
    updated_at: b.updated_at,
  }));

  return (
    <DashboardLayout>
      <BookingsTable initialData={initialData} initialTotal={count || 0} />
    </DashboardLayout>
  );
}
