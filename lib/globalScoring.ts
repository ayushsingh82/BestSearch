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

// Positive mentions score in full; neutral mentions ("also available", "similar to X") count
// but at reduced confidence; negative mentions ("avoid", "overrated") don't contribute at all.
const SENTIMENT_WEIGHT: Record<string, number> = {
  positive: 1,
  neutral: 0.6,
  negative: 0,
};

export type GlobalLeaderboardEntry = {
  name: string;
  score: number;
  mentions: number;
  engines: number;
  negative_mentions: number;
  neutral_mentions: number;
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
    {
      name: string;
      score: number;
      engines: Set<string>;
      mentions: number;
      negative_mentions: number;
      neutral_mentions: number;
    }
  > = {};

  for (const { engine, entities } of results) {
    const bonus = ENGINE_BONUS[engine.toLowerCase()] ?? 0;
    for (const e of entities) {
      const key = normalizeName(e.name);
      const sentimentWeight = SENTIMENT_WEIGHT[e.sentiment] ?? 1;
      if (!byNormalName[key]) {
        byNormalName[key] = {
          name: e.name.trim(),
          score: 0,
          engines: new Set(),
          mentions: 0,
          negative_mentions: 0,
          neutral_mentions: 0,
        };
      }
      const row = byNormalName[key];
      row.mentions += 1;
      if (e.sentiment === "negative") row.negative_mentions += 1;
      if (e.sentiment === "neutral") row.neutral_mentions += 1;
      if (sentimentWeight > 0) {
        const weight = RANK_WEIGHTS[Math.min(e.rank, 10)] ?? 0;
        row.score += (weight + bonus) * sentimentWeight;
        row.engines.add(engine);
      }
    }
  }

  return Object.values(byNormalName)
    .map((row) => ({
      name: row.name,
      score: Math.round(row.score * 100) / 100,
      mentions: row.mentions,
      engines: row.engines.size,
      negative_mentions: row.negative_mentions,
      neutral_mentions: row.neutral_mentions,
    }))
    .sort((a, b) => b.score - a.score);
}
