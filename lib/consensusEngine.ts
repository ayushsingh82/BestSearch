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

const SENTIMENT_WEIGHT: Record<string, number> = {
  positive: 1,
  neutral: 0.6,
  negative: 0,
};

export type ConsensusLeaderboardEntry = {
  name: string;
  consensus_score: number;
  engines_count: number;
};

function normalizeName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^\w\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Consensus = mentions * engines_count * average_rank_score (rank weight per mention, then average).
 */
export function calculateConsensusLeaderboard(
  results: { engine: string; entities: ExtractedEntity[] }[]
): ConsensusLeaderboardEntry[] {
  const byNormalName: Record<
    string,
    { name: string; engines: Set<string>; rankScores: number[] }
  > = {};

  for (const { engine, entities } of results) {
    for (const e of entities) {
      const sentimentWeight = SENTIMENT_WEIGHT[e.sentiment] ?? 1;
      if (sentimentWeight === 0) continue; // negative mentions excluded from consensus
      const key = normalizeName(e.name);
      const weight = (RANK_WEIGHTS[Math.min(e.rank, 10)] ?? 0) * sentimentWeight;
      if (!byNormalName[key]) {
        byNormalName[key] = { name: e.name.trim(), engines: new Set(), rankScores: [] };
      }
      const row = byNormalName[key];
      row.engines.add(engine);
      row.rankScores.push(weight);
    }
  }

  return Object.values(byNormalName)
    .map((row) => {
      const mentions = row.rankScores.length;
      const enginesCount = row.engines.size;
      const avgRankScore =
        mentions > 0
          ? row.rankScores.reduce((a, b) => a + b, 0) / mentions
          : 0;
      const consensus_score = Number(
        (mentions * enginesCount * avgRankScore).toFixed(2)
      );
      return {
        name: row.name,
        consensus_score,
        engines_count: enginesCount,
      };
    })
    .sort((a, b) => b.consensus_score - a.consensus_score);
}
