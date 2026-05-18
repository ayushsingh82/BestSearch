import { runScan } from "@/lib/scanExecutor";
import { extractEntities } from "@/lib/entityExtractor";
import { calculateGlobalScore, type GlobalLeaderboardEntry } from "@/lib/globalScoring";
import {
  calculateConsensusLeaderboard,
  type ConsensusLeaderboardEntry,
} from "@/lib/consensusEngine";
const RANK_WEIGHTS: Record<number, number> = {
  1: 10,
  2: 9,
  3: 8,
  4: 7,
  5: 6,
  6: 5,
  7: 4,
  8: 3,
  9: 2,
  10: 1,
};

export type ScanResponse = {
  scan_id?: string;
  query: string;
  engines: Record<string, { name: string; score: number }[]>;
  global_leaderboard: GlobalLeaderboardEntry[];
  consensus_leaderboard: ConsensusLeaderboardEntry[];
  query_variations_used: string[];
  total_queries_run: number;
  total_responses: number;
  debug_responses?: { query: string; engine: string; ai_response: string }[];
  volatility?: { volatility_index: number; stability_label: string };
};

function buildPerEngineLeaderboards(
  responses: { engine: string; ai_response: string }[]
): Record<string, { name: string; score: number }[]> {
  const byEngine: Record<string, { name: string; score: number }[]> = {};
  for (const r of responses) {
    const entities = extractEntities(r.ai_response);
    if (!byEngine[r.engine]) byEngine[r.engine] = [];
    for (const e of entities) {
      const weight = RANK_WEIGHTS[Math.min(e.rank, 10)] ?? 0;
      const key = e.name.trim().toLowerCase();
      const existing = byEngine[r.engine].find(
        (x) => x.name.toLowerCase() === key
      );
      if (existing) existing.score += weight;
      else byEngine[r.engine].push({ name: e.name.trim(), score: weight });
    }
  }
  for (const engine of Object.keys(byEngine)) {
    byEngine[engine].sort((a, b) => b.score - a.score);
  }
  return byEngine;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { query, engines } = body as { query?: string; engines?: string[] };

    const q = typeof query === "string" ? query.trim() : "";
    if (!q) {
      return Response.json(
        { error: "Missing or invalid: query (non-empty string)" },
        { status: 400 }
      );
    }
    if (!Array.isArray(engines) || engines.length === 0) {
      return Response.json(
        { error: "Missing or invalid: engines (non-empty array)" },
        { status: 400 }
      );
    }

    const supabaseUrlPre = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKeyPre = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (supabaseUrlPre && supabaseKeyPre) {
      const { createClient } = await import("@/lib/supabase/server");
      const supabasePre = await createClient();
      const {
        data: { user: userPre },
      } = await supabasePre.auth.getUser();
      if (userPre) {
        const { getQuotaStatus } = await import("@/lib/quota");
        const quota = await getQuotaStatus(supabasePre, userPre.id);
        if (quota.remaining != null && quota.remaining <= 0) {
          return Response.json(
            {
              error: `Free plan limit reached (${quota.limit} scans/month). Upgrade to continue.`,
              quota,
            },
            { status: 402 }
          );
        }
      }
    }

    const responses = await runScan({ query: q, engines });
    const resultsForScoring = responses.map((r) => ({
      engine: r.engine,
      entities: extractEntities(r.ai_response),
    }));

    const global_leaderboard = calculateGlobalScore(resultsForScoring);
    const consensus_leaderboard =
      calculateConsensusLeaderboard(resultsForScoring);
    const query_variations_used = [
      ...new Set(responses.map((r) => r.query)),
    ].slice(0, 12);
    const total_queries_run = query_variations_used.length;
    const total_responses = responses.length;

    const enginesLeaderboards = buildPerEngineLeaderboards(responses);

    let scanId: string | undefined;
    let volatility: ScanResponse["volatility"];
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (supabaseUrl && supabaseKey) {
      try {
        const { createClient } = await import("@/lib/supabase/server");
        const supabase = await createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();

        const { data: scanRow, error: scanErr } = await supabase
          .from("scans")
          .insert({
            user_id: user?.id ?? null,
            query: q,
          })
          .select("id")
          .single();

        if (!scanErr && scanRow?.id) {
          const newScanId: string = scanRow.id;
          scanId = newScanId;
          for (const engine of engines as string[]) {
            const leaderboard = enginesLeaderboards[engine] ?? [];
            const rawResponses = responses
              .filter((r) => r.engine === engine)
              .map((r) => r.ai_response);
            const topScore = leaderboard[0]?.score ?? null;
            await supabase.from("scan_results").insert({
              scan_id: newScanId,
              engine,
              leaderboard: leaderboard as unknown as Record<string, unknown>[],
              raw_responses: rawResponses,
              top_score: topScore,
              total_entities: leaderboard.length,
            });
          }
          const { computeAndUpdateVolatility } = await import(
            "@/lib/volatility"
          );
          const vol = await computeAndUpdateVolatility(supabase, newScanId, q);
          if (vol) {
            await supabase
              .from("scans")
              .update({
                volatility_index: vol.volatility_index,
                stability_label: vol.stability_label,
              })
              .eq("id", scanId);
            volatility = vol;
          }
        }
      } catch {
        // Persistence optional
      }
    }

    const response: ScanResponse = {
      ...(scanId && { scan_id: scanId }),
      query: q,
      engines: enginesLeaderboards,
      global_leaderboard,
      consensus_leaderboard,
      query_variations_used,
      total_queries_run,
      total_responses,
      debug_responses: responses.map((r) => ({
        query: r.query,
        engine: r.engine,
        ai_response: r.ai_response,
      })),
      ...(volatility && { volatility }),
    };

    return Response.json(response);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Scan failed";
    return Response.json({ error: message }, { status: 500 });
  }
}
