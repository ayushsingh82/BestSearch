import { createClient } from "@/lib/supabase/server";

/**
 * GET /api/analytics/web?days=30 — human-visitor traffic for the user's site
 * (is_bot = false rows only). See /api/analytics/llm for the bot counterpart.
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
    .select("session_id, path, referrer, country, device, utm_source, utm_medium, created_at")
    .eq("site_id", site.id)
    .eq("is_bot", false)
    .gte("created_at", since);

  const rows = events ?? [];
  const has_data = rows.length > 0;

  const sessions = new Set<string>();
  const pageCount = new Map<string, number>();
  const referrerCount = new Map<string, number>();
  const countryCount = new Map<string, number>();
  const deviceCount = new Map<string, number>();
  const sessionPageCounts = new Map<string, number>();
  const liveVisitors = new Set<string>();

  for (const e of rows) {
    sessions.add(e.session_id);
    pageCount.set(e.path, (pageCount.get(e.path) ?? 0) + 1);
    sessionPageCounts.set(e.session_id, (sessionPageCounts.get(e.session_id) ?? 0) + 1);

    let ref = "Direct";
    if (e.referrer) {
      try {
        ref = new URL(e.referrer).hostname.replace(/^www\./, "");
      } catch {
        ref = "Direct";
      }
    }
    referrerCount.set(ref, (referrerCount.get(ref) ?? 0) + 1);

    if (e.country) countryCount.set(e.country, (countryCount.get(e.country) ?? 0) + 1);
    deviceCount.set(e.device ?? "Unknown", (deviceCount.get(e.device ?? "Unknown") ?? 0) + 1);

    if (e.created_at >= liveSince) liveVisitors.add(e.session_id);
  }

  const bounceSessions = Array.from(sessionPageCounts.values()).filter((c) => c === 1).length;
  const bounceRate = sessions.size ? Math.round((bounceSessions / sessions.size) * 1000) / 10 : 0;

  const toSorted = (m: Map<string, number>, limit = 8) =>
    Array.from(m.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([key, count]) => ({ key, count }));

  return Response.json({
    site: { website_id: site.website_id, name: site.name, domain: site.domain },
    has_data,
    live_visitors: liveVisitors.size,
    visitors: sessions.size,
    pageviews: rows.length,
    bounce_rate: bounceRate,
    pages: toSorted(pageCount),
    referrers: toSorted(referrerCount),
    countries: toSorted(countryCount),
    devices: toSorted(deviceCount),
  });
}
