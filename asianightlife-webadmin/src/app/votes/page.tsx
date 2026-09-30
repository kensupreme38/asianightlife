import { DashboardLayout } from "@/components/dashboard/dashboard-layout";
import { VotesTable } from "@/components/dashboard/tables/votes-table";
import { createClient } from "@/lib/supabase/server";
import type { DJVote } from "@/lib/types";

export default async function VotesPage() {
  const supabase = await createClient();
  const { data, count } = await supabase
    .from("votes")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(0, 9);

  const djIds = [...new Set((data || []).map((v) => v.dj_id))];
  const { data: djs } = djIds.length
    ? await supabase.from("djs").select("id, name").in("id", djIds)
    : { data: [] };

  const djMap = new Map((djs || []).map((d) => [d.id, d.name]));

  const initialData: DJVote[] = (data || []).map((v) => ({
    id: String(v.id),
    dj_id: v.dj_id,
    user_id: v.user_id,
    dj_name: djMap.get(v.dj_id) || `DJ #${v.dj_id}`,
    created_at: v.created_at,
  }));

  return (
    <DashboardLayout>
      <VotesTable initialData={initialData} initialTotal={count || 0} />
    </DashboardLayout>
  );
}
