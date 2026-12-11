import { NextRequest } from "next/server";
import { requireUser } from "@/lib/auth";

export type ScanListItem = {
  id: string;
  query: string;
  created_at: string;
  volatility_index: number | null;
  stability_label: string | null;
  top_scores: Record<string, number>;
};

/**
 * GET /api/scans?query=xxx&limit=7
 * Returns the signed-in user's scans. Optional query filter. For trend: limit=7.
 */
export async function GET(req: NextRequest) {
  const auth = await requireUser();
  if (auth instanceof Response) return auth;
  const { supabase, user } = auth;

  try {
    const { searchParams } = new URL(req.url);
    const queryFilter = searchParams.get("query") ?? undefined;
    const limit = Math.min(50, parseInt(searchParams.get("limit") ?? "20", 10) || 20);

    let q = supabase
      .from("scans")
      .select("id, query, created_at, volatility_index, stability_label")
      .order("created_at", { ascending: false })
      .limit(limit);

    q = q.eq("user_id", user.id);
    if (queryFilter) {
      q = q.eq("query", queryFilter);
    }

    const { data: scans, error: scansError } = await q;

    if (scansError || !scans?.length) {
      return Response.json({ scans: [] });
    }

    const scanIds = scans.map((s) => s.id);
    const { data: results } = await supabase
      .from("scan_results")
      .select("scan_id, engine, top_score")
      .in("scan_id", scanIds);

    const scoresByScan = new Map<string, Record<string, number>>();
    for (const r of results ?? []) {
      if (!scoresByScan.has(r.scan_id)) scoresByScan.set(r.scan_id, {});
      if (r.engine != null && r.top_score != null) {
        scoresByScan.get(r.scan_id)![r.engine] = r.top_score;
      }
    }

    const list: ScanListItem[] = scans.map((s) => ({
      id: s.id,
      query: s.query,
      created_at: s.created_at,
      volatility_index: s.volatility_index ?? null,
      stability_label: s.stability_label ?? null,
      top_scores: scoresByScan.get(s.id) ?? {},
    }));

    return Response.json({ scans: list });
  } catch {
    return Response.json({ scans: [] });
  }
}
