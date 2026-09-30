import { DashboardLayout } from "@/components/dashboard/dashboard-layout";
import { ReviewsTable } from "@/components/dashboard/tables/reviews-table";
import { createClient } from "@/lib/supabase/server";
import type { VenueReview } from "@/lib/types";

export default async function ReviewsPage() {
  const supabase = await createClient();
  const { data, count } = await supabase
    .from("venue_reviews")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(0, 9);

  const initialData: VenueReview[] = (data || []).map((r) => ({
    id: String(r.id),
    venue_id: r.venue_id ? String(r.venue_id) : undefined,
    venue_slug: r.venue_slug,
    author: r.author,
    rating: r.rating,
    review_text: r.review_text,
    source: r.source,
    status: r.status,
    review_date: r.review_date,
    created_at: r.created_at,
    updated_at: r.updated_at,
  }));

  return (
    <DashboardLayout>
      <ReviewsTable initialData={initialData} initialTotal={count || 0} />
    </DashboardLayout>
  );
}
