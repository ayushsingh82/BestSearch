import { extractEntities } from "@/lib/entityExtractor";
import { calculateGlobalScore } from "@/lib/globalScoring";
import { calculateConsensusLeaderboard } from "@/lib/consensusEngine";
import { buildBusinessInsights, findBusinessByQuery, type BusinessInsight } from "@/lib/geo/keywordInsights";
import { explainRanking, outrankingTips } from "@/lib/geo/recommendations";

/**
 * GET /api/scan/[id]/recommendations?target=BrandName
 * Rebuilds a stored scan's leaderboard and returns GEO recommendations for `target`
 * (or general top-of-funnel recommendations keyed off the consensus leader if omitted).
 */
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { searchParams } = new URL(req.url);
  const target = searchParams.get("target")?.trim() || "";

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseKey) {
    return Response.json(
      { error: { code: "SUPABASE_NOT_CONFIGURED", message: "Supabase not configured" } },
      { status: 503 }
    );
  }

  const { createClient } = await import("@/lib/supabase/server");
  const supabase = await createClient();

  const { data: scan, error: scanErr } = await supabase
    .from("scans")
    .select("id, query")
    .eq("id", id)
    .single();

  if (scanErr || !scan) {
    return Response.json(
      { error: { code: "SCAN_NOT_FOUND", message: `No scan found for id "${id}"` } },
      { status: 404 }
    );
  }

  const { data: rows } = await supabase
    .from("scan_results")
    .select("engine, leaderboard, raw_responses")
    .eq("scan_id", id);

  const results = rows ?? [];
  const engines: Record<string, { name: string; score: number }[]> = {};
  const resultsForScoring: { engine: string; entities: ReturnType<typeof extractEntities> }[] = [];

  for (const row of results) {
    const engine = row.engine as string;
    engines[engine] = (row.leaderboard as { name: string; score: number }[]) ?? [];
    const raw = (row.raw_responses as string[]) ?? [];
    raw.forEach((text) => {
      resultsForScoring.push({ engine, entities: extractEntities(text) });
    });
  }

  if (Object.keys(engines).length === 0) {
    return Response.json(
      { error: { code: "NO_RESULTS", message: "Scan has no stored results to derive recommendations from" } },
      { status: 422 }
    );
  }

  const global_leaderboard = calculateGlobalScore(resultsForScoring);
  const consensus_leaderboard = calculateConsensusLeaderboard(resultsForScoring);
  const insights = buildBusinessInsights({ engines, global_leaderboard, consensus_leaderboard });
  const allEngines = Object.keys(engines);

  const leader = insights[0] ?? null;
  const foundInsight = target ? findBusinessByQuery(insights, target) : null;

  // Target given but absent from every leaderboard: build a stub insight (all-null per-engine
  // ranks) so outrankingTips takes its dedicated "you don't appear anywhere" branch, rather
  // than silently falling back to the generic leader-keyed playbook.
  const missingStub: BusinessInsight | null =
    target && !foundInsight
      ? {
          name: target,
          global_rank: null,
          global_score: 0,
          consensus_rank: null,
          consensus_score: 0,
          total_mentions: 0,
          engines_present: [],
          engines_missing: allEngines,
          best_engine: null,
          worst_engine: null,
          per_engine: Object.fromEntries(allEngines.map((e) => [e, { rank: null, score: 0 }])),
        }
      : null;

  const targetInsight = foundInsight ?? missingStub;

  const recommendations = outrankingTips({
    target: targetInsight,
    leader: target ? leader : null, // no target → general leader-keyed playbook, not a "you vs leader" framing
    allEngines,
  });

  return Response.json({
    scan_id: scan.id,
    query: scan.query,
    target: target || null,
    target_found: Boolean(foundInsight),
    ranking_explanation: foundInsight ? explainRanking(foundInsight, allEngines.length) : [],
    target_insight: targetInsight,
    leader: leader ? { name: leader.name, global_rank: leader.global_rank, global_score: leader.global_score } : null,
    recommendations,
  });
}
