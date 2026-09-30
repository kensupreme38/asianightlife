import { createClient } from "@/utils/supabase/server";

export type ConciergeSettings = {
  gemini_prompt: string;
  custom_rules: Array<{ keywords: string[]; response: string }>;
  gemini_enabled: boolean;
};

export async function fetchConciergeSettings(): Promise<ConciergeSettings | null> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("site_settings")
      .select("key, value")
      .in("key", ["concierge_gemini_prompt", "concierge_custom_rules", "concierge_gemini_enabled"]);

    if (error || !data?.length) return null;

    const map = Object.fromEntries(data.map((r) => [r.key, r.value]));
    return {
      gemini_prompt: typeof map.concierge_gemini_prompt === "string" ? map.concierge_gemini_prompt : "",
      custom_rules: Array.isArray(map.concierge_custom_rules) ? map.concierge_custom_rules : [],
      gemini_enabled: map.concierge_gemini_enabled !== false,
    };
  } catch {
    return null;
  }
}
