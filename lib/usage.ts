import type { SupabaseClient } from "@supabase/supabase-js";
import { getAdminClient } from "@/lib/supabase/admin";

export type UsageKind = "scan" | "tool";

/**
 * Check limits and record one paid API use (see consume_usage in migration 008).
 * Returns a refund function, or the error response to return.
 */
export async function consumeUsage(
  supabase: SupabaseClient,
  kind: UsageKind
): Promise<{ refund: () => Promise<void> } | Response> {
  const { data, error } = await supabase.rpc("consume_usage", { p_kind: kind });
  if (error || !data) {
    console.error("[usage]", error?.message);
    return Response.json({ error: "Usage limits are unavailable. Try again later." }, { status: 503 });
  }
  if (!data.allowed) {
    if (data.reason === "rate") {
      return Response.json(
        { error: "Too many requests. Retry in a minute." },
        { status: 429, headers: { "Retry-After": "60" } }
      );
    }
    if (data.reason === "quota") {
      return Response.json(
        { error: `Monthly limit reached (${data.limit}). Upgrade to continue.` },
        { status: 402 }
      );
    }
    return Response.json({ error: "Please sign in to continue" }, { status: 401 });
  }
  return {
    // Give the use back when our side fails. Needs the service role key.
    refund: async () => {
      await getAdminClient()?.from("usage_events").delete().eq("id", data.id);
    },
  };
}
