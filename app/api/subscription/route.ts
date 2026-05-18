import { getQuotaStatus } from "@/lib/quota";
import { FREE_SCAN_LIMIT } from "@/lib/stripe";

/**
 * GET /api/subscription
 * Returns the signed-in user's plan + remaining free quota.
 * For anonymous or unconfigured Supabase, returns a free placeholder.
 */
export async function GET() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseKey) {
    return Response.json({
      plan: "free",
      active: false,
      used: 0,
      limit: FREE_SCAN_LIMIT,
      remaining: FREE_SCAN_LIMIT,
    });
  }

  const { createClient } = await import("@/lib/supabase/server");
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return Response.json({
      plan: "free",
      active: false,
      used: 0,
      limit: FREE_SCAN_LIMIT,
      remaining: FREE_SCAN_LIMIT,
    });
  }

  const status = await getQuotaStatus(supabase, user.id);
  return Response.json(status);
}
