import { createVenuesReader } from "@/utils/supabase/venues-reader";

export interface ServerDJ {
  id: string;
  name: string;
  image_url: string;
  bio?: string;
  genres: string[];
  country: string;
  votes_count: number;
  rank: number;
  created_at?: string;
  updated_at?: string | null;
  user_id?: string;
}

/**
 * Fetch all active DJs sorted by vote count (read-only, server-side).
 */
export async function fetchActiveDJs(): Promise<ServerDJ[]> {
  try {
    const supabase = await createVenuesReader();

    // Try dj_stats view first
    const { data: statsData, error: statsError } = await supabase
      .from("dj_stats")
      .select("*")
      .order("votes_count", { ascending: false });

    if (!statsError && statsData && statsData.length > 0) {
      let currentRank = 1;
      return statsData.map((item: Record<string, unknown>, idx: number) => {
        const votes = Number(item.votes_count ?? 0);
        if (idx > 0 && votes < Number(statsData[idx - 1].votes_count ?? 0)) {
          currentRank = idx + 1;
        }
        return {
          id: String(item.id),
          name: String(item.name ?? ""),
          image_url: String(item.image_url ?? ""),
          bio: (item.bio as string) || undefined,
          genres: Array.isArray(item.genres) ? (item.genres as string[]) : [],
          country: String(item.country ?? ""),
          votes_count: votes,
          rank: currentRank,
          created_at: item.created_at ? String(item.created_at) : undefined,
          updated_at: item.updated_at ? String(item.updated_at) : null,
          user_id: item.user_id ? String(item.user_id) : undefined,
        };
      });
    }

    // Fallback to djs table directly
    const { data: djs, error } = await supabase
      .from("djs")
      .select("id, name, image_url, bio, genres, country, created_at, updated_at, user_id")
      .eq("is_active", true)
      .eq("status", "active")
      .order("created_at", { ascending: false });

    if (error || !djs) return [];

    return djs.map((dj: Record<string, unknown>, idx: number) => ({
      id: String(dj.id),
      name: String(dj.name ?? ""),
      image_url: String(dj.image_url ?? ""),
      bio: (dj.bio as string) || undefined,
      genres: Array.isArray(dj.genres) ? (dj.genres as string[]) : [],
      country: String(dj.country ?? ""),
      votes_count: 0,
      rank: idx + 1,
      created_at: dj.created_at ? String(dj.created_at) : undefined,
      updated_at: dj.updated_at ? String(dj.updated_at) : null,
      user_id: dj.user_id ? String(dj.user_id) : undefined,
    }));
  } catch {
    return [];
  }
}

/**
 * Fetch a single active DJ by numeric ID (read-only, server-side).
 * Returns null if ID is invalid or DJ does not exist.
 */
export async function fetchDJById(id: string): Promise<ServerDJ | null> {
  if (!/^\d+$/.test(id)) return null;
  const djId = parseInt(id, 10);
  if (Number.isNaN(djId) || djId <= 0) return null;

  try {
    const supabase = await createVenuesReader();

    // Try dj_stats view first
    const { data: djStats, error: statsError } = await supabase
      .from("dj_stats")
      .select("*")
      .eq("id", djId)
      .maybeSingle();

    if (!statsError && djStats) {
      const { data: allStats } = await supabase
        .from("dj_stats")
        .select("id, votes_count");

      const currentVotes = Number(djStats.votes_count ?? 0);
      const higherCount = (allStats || []).filter(
        (d: Record<string, unknown>) => Number(d.votes_count ?? 0) > currentVotes
      ).length;

      return {
        id: String(djStats.id),
        name: String(djStats.name ?? ""),
        image_url: String(djStats.image_url ?? ""),
        bio: (djStats.bio as string) || undefined,
        genres: Array.isArray(djStats.genres) ? (djStats.genres as string[]) : [],
        country: String(djStats.country ?? ""),
        votes_count: currentVotes,
        rank: higherCount + 1,
        created_at: djStats.created_at ? String(djStats.created_at) : undefined,
        updated_at: djStats.updated_at ? String(djStats.updated_at) : null,
        user_id: djStats.user_id ? String(djStats.user_id) : undefined,
      };
    }

    // Fallback to djs table
    const { data: dj, error: djError } = await supabase
      .from("djs")
      .select("id, name, image_url, bio, genres, country, created_at, updated_at, user_id")
      .eq("id", djId)
      .eq("is_active", true)
      .eq("status", "active")
      .maybeSingle();

    if (djError || !dj) return null;

    const { count: votesCount } = await supabase
      .from("votes")
      .select("*", { count: "exact", head: true })
      .eq("dj_id", djId);

    return {
      id: String(dj.id),
      name: String(dj.name ?? ""),
      image_url: String(dj.image_url ?? ""),
      bio: (dj.bio as string) || undefined,
      genres: Array.isArray(dj.genres) ? (dj.genres as string[]) : [],
      country: String(dj.country ?? ""),
      votes_count: votesCount ?? 0,
      rank: 1,
      created_at: dj.created_at ? String(dj.created_at) : undefined,
      updated_at: dj.updated_at ? String(dj.updated_at) : null,
      user_id: dj.user_id ? String(dj.user_id) : undefined,
    };
  } catch {
    return null;
  }
}
