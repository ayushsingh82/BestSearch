import type { SupabaseClient } from "@supabase/supabase-js";
import { FREE_SCAN_LIMIT } from "@/lib/stripe";

export type QuotaStatus = {
  plan: "free" | "starter" | "pro" | "enterprise";
  active: boolean;
  used: number;
  limit: number | null;
  remaining: number | null;
};

/**
 * Resolve a user's current scan quota for this calendar month.
 * Paid + active plans return remaining=null (unlimited).
 */
export async function getQuotaStatus(
  supabase: SupabaseClient,
  userId: string
): Promise<QuotaStatus> {
  const { data: sub } = await supabase
    .from("subscriptions")
    .select("plan, status")
    .eq("user_id", userId)
    .maybeSingle();

  const plan = (sub?.plan as QuotaStatus["plan"]) ?? "free";
  const active = sub?.status === "active" || sub?.status === "trialing";

  if (plan !== "free" && active) {
    return { plan, active: true, used: 0, limit: null, remaining: null };
  }

  const monthStart = new Date();
  monthStart.setUTCDate(1);
  monthStart.setUTCHours(0, 0, 0, 0);

  const { count } = await supabase
    .from("usage_events")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("kind", "scan")
    .gte("created_at", monthStart.toISOString());

  const used = count ?? 0;
  return {
    plan: "free",
    active: false,
    used,
    limit: FREE_SCAN_LIMIT,
    remaining: Math.max(0, FREE_SCAN_LIMIT - used),
  };
}
