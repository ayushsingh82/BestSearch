import { runScan } from "@/lib/scanExecutor";
import { extractEntities } from "@/lib/entityExtractor";
import { calculateGlobalScore, type GlobalLeaderboardEntry } from "@/lib/globalScoring";
import {
  calculateConsensusLeaderboard,
  type ConsensusLeaderboardEntry,
} from "@/lib/consensusEngine";
import { aggregateCitations, type CitationIntelligence } from "@/lib/citationAggregator";
import { requireUser } from "@/lib/auth";
import { consumeUsage } from "@/lib/usage";
import { cacheKey, getCached, setCached } from "@/lib/scanCache";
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
  volatility?: { volatility_index: number; stability_label: string };
  citation_intelligence?: CitationIntelligence;
};

const SENTIMENT_WEIGHT: Record<string, number> = {
  positive: 1,
  neutral: 0.6,
  negative: 0,
};

function buildPerEngineLeaderboards(
  responses: { engine: string; ai_response: string }[]
): Record<string, { name: string; score: number }[]> {
  const byEngine: Record<string, { name: string; score: number }[]> = {};
  for (const r of responses) {
    const entities = extractEntities(r.ai_response);
    if (!byEngine[r.engine]) byEngine[r.engine] = [];
    for (const e of entities) {
      const sentimentWeight = SENTIMENT_WEIGHT[e.sentiment] ?? 1;
      if (sentimentWeight === 0) continue; // don't score negative mentions
      const weight = (RANK_WEIGHTS[Math.min(e.rank, 10)] ?? 0) * sentimentWeight;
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

const ALLOWED_ENGINES = ["perplexity", "openai", "gemini", "claude", "chatgpt_search"];
const MAX_TEXT = 200;

export async function POST(req: Request) {
  const auth = await requireUser();
  if (auth instanceof Response) return auth;
  const { supabase, user } = auth;
  let refund: (() => Promise<void>) | undefined;

  try {
    const body = await req.json();
    const { query, engines, target_brand, force_refresh, location } = body as {
      query?: string;
      engines?: string[];
      target_brand?: string;
      force_refresh?: boolean;
      location?: string;
    };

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

    if (
      q.length > MAX_TEXT ||
      (location?.length ?? 0) > MAX_TEXT ||
      (target_brand?.length ?? 0) > MAX_TEXT ||
      engines.length > ALLOWED_ENGINES.length ||
      !engines.every((e) => ALLOWED_ENGINES.includes(e))
    ) {
      return Response.json({ error: "Invalid query or engines" }, { status: 400 });
    }

    // Cached per user and per input, so nobody sees another account's result
    const key = JSON.stringify([user.id, cacheKey(q, engines), location?.trim() ?? "", target_brand?.trim() ?? ""]);
    if (!force_refresh) {
      const cached = getCached(key);
      if (cached) {
        return Response.json({ ...cached, from_cache: true });
      }
    }

    const usage = await consumeUsage(supabase, "scan");
    if (usage instanceof Response) return usage;
    refund = usage.refund;

    const responses = await runScan({ query: q, engines, location: location?.trim() || undefined });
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
    try {
        const { data: scanRow, error: scanErr } = await supabase
          .from("scans")
          .insert({
            user_id: user.id,
            query: q,
            target_brand: target_brand ?? null,
          })
          .select("id")
          .single();

        if (!scanErr && scanRow?.id) {
          const newScanId: string = scanRow.id;
          scanId = newScanId;
          for (const engine of engines as string[]) {
            const leaderboard = enginesLeaderboards[engine] ?? [];
            const engineResponses = responses.filter((r) => r.engine === engine);
            const rawResponses = engineResponses.map((r) => r.ai_response);
            // Parallel array to raw_responses — citations[i] belongs to raw_responses[i].
            const citations = engineResponses.map((r) => r.citations ?? []);
            const topScore = leaderboard[0]?.score ?? null;
            await supabase.from("scan_results").insert({
              scan_id: newScanId,
              engine,
              leaderboard: leaderboard as unknown as Record<string, unknown>[],
              raw_responses: rawResponses,
              citations,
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

          // Slack alert: fire if user has a webhook and a target brand rank changed
          if (target_brand) {
            try {
              const { data: userSettings } = await supabase
                .from("user_settings")
                .select("slack_webhook_url")
                .eq("user_id", user.id)
                .maybeSingle();
              if (userSettings?.slack_webhook_url) {
                // Use already-computed global leaderboard to find target rank
                const currentRankEntry = global_leaderboard.findIndex(
                  (e) => e.name.toLowerCase().includes(target_brand.toLowerCase())
                );
                const currentRank = currentRankEntry >= 0 ? currentRankEntry + 1 : null;

                // Get previous scan rank
                const { data: prevScan } = await supabase
                  .from("scans")
                  .select("id")
                  .eq("user_id", user.id)
                  .eq("query", q)
                  .neq("id", newScanId)
                  .order("created_at", { ascending: false })
                  .limit(1)
                  .maybeSingle();

                if (prevScan && currentRank != null) {
                  const { sendSlackAlert } = await import("@/lib/slackAlert");
                  await sendSlackAlert(userSettings.slack_webhook_url, {
                    query: q,
                    target_brand,
                    rank_before: null,
                    rank_after: currentRank,
                    engines_gained: [],
                    engines_lost: [],
                  });
                }
              }
            } catch {
              // Slack alert is best-effort
            }
          }
        }
    } catch {
      // Persistence optional
    }

    const citation_intelligence = aggregateCitations(
      responses.map((r) => ({ engine: r.engine, ai_response: r.ai_response, citations: r.citations })),
      target_brand
    );

    const response: ScanResponse = {
      ...(scanId && { scan_id: scanId }),
      query: q,
      engines: enginesLeaderboards,
      global_leaderboard,
      consensus_leaderboard,
      query_variations_used,
      total_queries_run,
      total_responses,
      ...(volatility && { volatility }),
      citation_intelligence,
    };

    setCached(key, response);
    return Response.json(response);
  } catch (err) {
    await refund?.();
    console.error("[scan]", err);
    return Response.json({ error: "Scan failed. Please try again." }, { status: 500 });
  }
}
