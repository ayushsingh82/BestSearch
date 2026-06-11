import { generateQueryVariations } from "@/lib/queryExpansion";
import { runEngine, type EngineName } from "@/lib/engines";
import { buildRankingPrompt } from "@/lib/rankingPrompt";

export type ScanResponseItem = {
  query: string;
  engine: string;
  ai_response: string;
  citations: string[];
  timestamp: string;
};

const MAX_QUERIES = 12;
const QUERY_TIMEOUT_MS = 55_000;

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error("Request timeout")), ms)
    ),
  ]);
}

/**
 * Run query variations across selected engines. Returns array of raw responses.
 */
export async function runScan(params: {
  query: string;
  engines: string[];
  location?: string;
}): Promise<ScanResponseItem[]> {
  const { query, engines, location } = params;
  const variations = generateQueryVariations(query, location).slice(0, MAX_QUERIES);
  const results: ScanResponseItem[] = [];

  for (const q of variations) {
    const prompt = buildRankingPrompt(q);
    for (const engine of engines as EngineName[]) {
      try {
        const engineResult = await withTimeout(
          runEngine(engine, prompt),
          QUERY_TIMEOUT_MS
        );
        results.push({
          query: q,
          engine,
          ai_response: engineResult.content,
          citations: engineResult.citations,
          timestamp: new Date().toISOString(),
        });
      } catch {
        results.push({
          query: q,
          engine,
          ai_response: "",
          citations: [],
          timestamp: new Date().toISOString(),
        });
      }
    }
  }

  return results;
}
