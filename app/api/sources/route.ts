import { createClient } from "@/lib/supabase/server";

export type SourceDomain = {
  domain: string;
  engines: string[];
  usage_count: number;
  first_seen: string;
  last_seen: string;
};

function extractDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

/**
 * GET /api/sources — aggregate cited domains across the user's scan history
 * (not just the in-memory result of one scan). Powers the Sources dashboard.
 */
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return Response.json({ domains: [] });

  const { data: scans } = await supabase
    .from("scans")
    .select("id, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(30);

  if (!scans?.length) return Response.json({ domains: [] });

  const scanDate = new Map(scans.map((s) => [s.id, s.created_at as string]));
  const scanIds = scans.map((s) => s.id);

  const { data: results } = await supabase
    .from("scan_results")
    .select("scan_id, engine, citations")
    .in("scan_id", scanIds);

  const domainMap = new Map<
    string,
    { engines: Set<string>; usage_count: number; first_seen: string; last_seen: string }
  >();

  for (const row of results ?? []) {
    const createdAt = scanDate.get(row.scan_id as string);
    if (!createdAt) continue;
    const engine = row.engine as string;
    const citationsPerResponse = (row.citations as string[][]) ?? [];
    for (const urls of citationsPerResponse) {
      for (const url of urls) {
        const domain = extractDomain(url);
        if (!domain) continue;
        const entry = domainMap.get(domain) ?? {
          engines: new Set<string>(),
          usage_count: 0,
          first_seen: createdAt,
          last_seen: createdAt,
        };
        entry.engines.add(engine);
        entry.usage_count += 1;
        if (createdAt < entry.first_seen) entry.first_seen = createdAt;
        if (createdAt > entry.last_seen) entry.last_seen = createdAt;
        domainMap.set(domain, entry);
      }
    }
  }

  const domains: SourceDomain[] = Array.from(domainMap.entries())
    .map(([domain, e]) => ({
      domain,
      engines: Array.from(e.engines),
      usage_count: e.usage_count,
      first_seen: e.first_seen,
      last_seen: e.last_seen,
    }))
    .sort((a, b) => b.usage_count - a.usage_count)
    .slice(0, 50);

  return Response.json({ domains });
}
