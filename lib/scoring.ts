import type { RankItem } from "./parseRanking";

const positionWeights: Record<number, number> = {
  1: 10,
  2: 8,
  3: 6,
  4: 5,
  5: 4,
  6: 3,
  7: 2,
  8: 1,
};

export type LeaderboardEntry = { name: string; score: number };

/**
 * Aggregate rankings across query results using position weights.
 */
export function calculateLeaderboard(allResults: RankItem[][]): LeaderboardEntry[] {
  const scoreMap: Record<string, number> = {};

  for (const queryResult of allResults) {
    if (!Array.isArray(queryResult)) continue;
    for (const item of queryResult) {
      const weight = positionWeights[item.rank] ?? 0;
      const name = item.name.trim();
      if (!name) continue;
      scoreMap[name] = (scoreMap[name] ?? 0) + weight;
    }
  }

  return Object.entries(scoreMap)
    .map(([name, score]) => ({ name, score }))
    .sort((a, b) => b.score - a.score);
}
