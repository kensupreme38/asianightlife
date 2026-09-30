import { createClient } from "@/utils/supabase/server";
import { createPublicAnonClient, createServiceRoleClient } from "@/utils/supabase/service";
import type { SupabaseClient } from "@supabase/supabase-js";

export async function createBlogReader(): Promise<SupabaseClient> {
  return (
    createServiceRoleClient() ??
    createPublicAnonClient() ??
    (await createClient())
  );
}
