import type { ExtractedEntity } from "@/lib/entityExtractor";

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

const ENGINE_BONUS: Record<string, number> = {
  perplexity: 2,
  openai: 1,
  gemini: 1,
};

export type GlobalLeaderboardEntry = {
  name: string;
  score: number;
  mentions: number;
  engines: number;
  negative_mentions: number;
};

function normalizeName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^\w\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Aggregate results across engines and queries. Rank weights 1=10 .. 10=1; engine bonus Perplexity +2, OpenAI +1, Gemini +1.
 */
export function calculateGlobalScore(
  results: { engine: string; entities: ExtractedEntity[] }[]
): GlobalLeaderboardEntry[] {
  const byNormalName: Record<
    string,
    { name: string; score: number; engines: Set<string>; mentions: number; negative_mentions: number }
  > = {};

  for (const { engine, entities } of results) {
    const bonus = ENGINE_BONUS[engine.toLowerCase()] ?? 0;
    for (const e of entities) {
      const key = normalizeName(e.name);
      const isNegative = e.sentiment === "negative";
      if (!byNormalName[key]) {
        byNormalName[key] = {
          name: e.name.trim(),
          score: 0,
          engines: new Set(),
          mentions: 0,
          negative_mentions: 0,
        };
      }
      const row = byNormalName[key];
      row.mentions += 1;
      if (isNegative) {
        // Negative mentions don't contribute to score or engine spread
        row.negative_mentions += 1;
      } else {
        const weight = RANK_WEIGHTS[Math.min(e.rank, 10)] ?? 0;
        row.score += weight + bonus;
        row.engines.add(engine);
      }
    }
  }

  return Object.values(byNormalName)
    .map((row) => ({
      name: row.name,
      score: row.score,
      mentions: row.mentions,
      engines: row.engines.size,
      negative_mentions: row.negative_mentions,
    }))
    .sort((a, b) => b.score - a.score);
}
