import { extractEntities } from "@/lib/entityExtractor";
import { calculateGlobalScore } from "@/lib/globalScoring";
import { calculateConsensusLeaderboard } from "@/lib/consensusEngine";
import { generateQueryVariations } from "@/lib/queryExpansion";
import { aggregateCitations } from "@/lib/geo/citationAggregator";
import type { ScanResponse } from "@/app/api/scan/route";

/**
 * GET /api/scan/[id] — rebuild a stored ScanResponse from scans + scan_results.
 */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseKey) {
    return Response.json({ error: "Supabase not configured" }, { status: 503 });
  }

  const { createClient } = await import("@/lib/supabase/server");
  const supabase = await createClient();

  const { data: scan, error: scanErr } = await supabase
    .from("scans")
    .select("id, query, created_at, volatility_index, stability_label")
    .eq("id", id)
    .single();

  if (scanErr || !scan) {
    return Response.json({ error: "Scan not found" }, { status: 404 });
  }

  const { data: rows } = await supabase
    .from("scan_results")
    .select("engine, leaderboard, raw_responses, citations")
    .eq("scan_id", id);

  const results = rows ?? [];

  const engines: ScanResponse["engines"] = {};
  const resultsForScoring: { engine: string; entities: ReturnType<typeof extractEntities> }[] = [];
  const debug_responses: { query: string; engine: string; ai_response: string }[] = [];
  const citationInputs: { engine: string; ai_response: string; citations: string[] }[] = [];

  for (const row of results) {
    const engine = row.engine as string;
    engines[engine] = (row.leaderboard as { name: string; score: number }[]) ?? [];
    const raw = (row.raw_responses as string[]) ?? [];
    // citations is a parallel array to raw_responses (see app/api/scan/route.ts insert).
    const citationsPerResponse = (row.citations as string[][]) ?? [];
    raw.forEach((text, i) => {
      resultsForScoring.push({ engine, entities: extractEntities(text) });
      debug_responses.push({ query: scan.query, engine, ai_response: text });
      citationInputs.push({ engine, ai_response: text, citations: citationsPerResponse[i] ?? [] });
    });
  }

  const variations = generateQueryVariations(scan.query).slice(0, 12);
  const total_responses = debug_responses.length;
  const engineCount = results.length || 1;
  const total_queries_run = Math.min(
    variations.length,
    Math.max(1, Math.round(total_responses / engineCount))
  );

  const response: ScanResponse = {
    scan_id: scan.id,
    query: scan.query,
    engines,
    global_leaderboard: calculateGlobalScore(resultsForScoring),
    consensus_leaderboard: calculateConsensusLeaderboard(resultsForScoring),
    query_variations_used: variations.slice(0, total_queries_run),
    total_queries_run,
    total_responses,
    debug_responses,
    ...(scan.volatility_index != null && scan.stability_label
      ? {
          volatility: {
            volatility_index: Number(scan.volatility_index),
            stability_label: scan.stability_label,
          },
        }
      : {}),
    citation_intelligence: aggregateCitations(citationInputs),
  };

  return Response.json(response);
}
