import type { LeaderboardEntry } from "./scoring";

export type ConsensusEntry = {
  name: string;
  consensus_score: number;
  engines_count: number;
};

/**
 * Cross-engine consensus: weight by how many engines mention an entity.
 * consensus_score = (sum of engine scores) * (engine_frequency / total_engines)
 */
export function calculateConsensus(
  enginesData: Record<string, LeaderboardEntry[]>,
  totalEngines: number
): ConsensusEntry[] {
  if (totalEngines <= 0) return [];

  const byName: Record<
    string,
    { sumScore: number; engines: Set<string> }
  > = {};

  for (const [engine, entries] of Object.entries(enginesData)) {
    for (const { name, score } of entries) {
      const n = name.trim();
      if (!n) continue;
      if (!byName[n]) {
        byName[n] = { sumScore: 0, engines: new Set() };
      }
      byName[n].sumScore += score;
      byName[n].engines.add(engine);
    }
  }

  return Object.entries(byName)
    .map(([name, { sumScore, engines }]) => ({
      name,
      consensus_score: Number(
        (
          sumScore *
          (engines.size / totalEngines)
        ).toFixed(2)
      ),
      engines_count: engines.size,
    }))
    .sort((a, b) => b.consensus_score - a.consensus_score);
}
