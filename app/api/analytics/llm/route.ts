import { createClient } from "@/lib/supabase/server";

/**
 * GET /api/analytics/llm?days=30 — AI/bot crawler traffic for the user's site
 * (is_bot = true rows only). See /api/analytics/web for the human counterpart.
 */
export async function GET(req: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { data: site } = await supabase
    .from("sites")
    .select("id, website_id, name, domain")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!site) {
    return Response.json({ site: null, has_data: false });
  }

  const url = new URL(req.url);
  const days = Math.min(90, Math.max(1, parseInt(url.searchParams.get("days") ?? "30", 10) || 30));
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
  const liveSince = new Date(Date.now() - 5 * 60 * 1000).toISOString();

  const { data: events } = await supabase
    .from("site_events")
    .select("session_id, path, bot_name, bot_category, created_at")
    .eq("site_id", site.id)
    .eq("is_bot", true)
    .gte("created_at", since);

  const rows = events ?? [];
  const has_data = rows.length > 0;

  const pageCount = new Map<string, { visitors: Set<string>; views: number }>();
  const botCount = new Map<string, number>();
  const liveBots = new Set<string>();

  for (const e of rows) {
    const entry = pageCount.get(e.path) ?? { visitors: new Set<string>(), views: 0 };
    entry.visitors.add(e.session_id);
    entry.views += 1;
    pageCount.set(e.path, entry);

    const name = e.bot_name ?? "Unknown Bot";
    botCount.set(name, (botCount.get(name) ?? 0) + 1);

    if (e.created_at >= liveSince) liveBots.add(e.session_id);
  }

  const pages = Array.from(pageCount.entries())
    .map(([path, v]) => ({ path, visitors: v.visitors.size, views: v.views }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 8);

  const bots = Array.from(botCount.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 12);

  return Response.json({
    site: { website_id: site.website_id, name: site.name, domain: site.domain },
    has_data,
    live_bots: liveBots.size,
    bot_pageviews: rows.length,
    pages,
    bots,
  });
}
