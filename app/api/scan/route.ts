import { generateSearchQueries } from "@/lib/queryGenerator";
import { runEngine, type EngineName } from "@/lib/engines";
import { parseRanking } from "@/lib/parseRanking";
import { calculateLeaderboard, type LeaderboardEntry } from "@/lib/scoring";
import { buildRankingPrompt } from "@/lib/rankingPrompt";
import { calculateConsensus, type ConsensusEntry } from "@/lib/consensus";
import type { RankItem } from "@/lib/parseRanking";

export type ScanResponse = {
  scan_id?: string;
  query: string;
  engines: Record<string, LeaderboardEntry[]>;
  consensus: ConsensusEntry[];
  combinedScore: number;
  volatility?: { volatility_index: number; stability_label: string };
};

const QUERY_TIMEOUT_MS = 55_000;

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error("Request timeout")), ms)
    ),
  ]);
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

    const queries = generateSearchQueries(q);
    const results: Record<string, LeaderboardEntry[]> = {};
    const rawByEngine: Record<string, string[]> = {};

    for (const engine of engines as EngineName[]) {
      const allResults: RankItem[][] = [];
      const rawResponses: string[] = [];

      const runOne = async (
        singleQuery: string
      ): Promise<{ ranking: RankItem[]; raw: string }> => {
        const prompt = buildRankingPrompt(singleQuery);
        const raw = await withTimeout(
          runEngine(engine, prompt),
          QUERY_TIMEOUT_MS
        );
        const ranking = parseRanking(raw);
        return { ranking, raw };
      };

      const queryResults = await Promise.all(
        queries.map((singleQuery) =>
          runOne(singleQuery).catch(() => ({
            ranking: [] as RankItem[],
            raw: "",
          }))
        )
      );

      for (const { ranking, raw } of queryResults) {
        allResults.push(ranking);
        rawResponses.push(raw);
      }

      results[engine] = calculateLeaderboard(allResults);
      rawByEngine[engine] = rawResponses;
    }

    const consensus = calculateConsensus(results, engines.length);
    const topScores = Object.values(results)
      .map((entries) => entries[0]?.score ?? 0)
      .filter((s) => s > 0);
    const combinedScore =
      topScores.length > 0
        ? Number(
            (topScores.reduce((a, b) => a + b, 0) / topScores.length).toFixed(2)
          )
        : 0;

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
          scanId = scanRow.id;

          for (const engine of engines as string[]) {
            const leaderboard = results[engine] ?? [];
            const rawResponses = rawByEngine[engine] ?? [];
            const topScore = leaderboard[0]?.score ?? null;
            await supabase.from("scan_results").insert({
              scan_id: scanId,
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
          const vol = await computeAndUpdateVolatility(supabase, scanId, q);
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
        // Persistence optional; response still returned
      }
    }

    const response: ScanResponse = {
      ...(scanId && { scan_id: scanId }),
      query: q,
      engines: results,
      consensus,
      combinedScore,
      ...(volatility && { volatility }),
    };

    return Response.json(response);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Scan failed";
    return Response.json({ error: message }, { status: 500 });
  }
}
