import type { GlobalLeaderboardEntry } from "@/lib/globalScoring";
import type { ConsensusLeaderboardEntry } from "@/lib/consensusEngine";

export type EngineLeaderboardMap = Record<string, { name: string; score: number }[]>;

export type BusinessInsight = {
  name: string;
  global_rank: number | null;
  global_score: number;
  consensus_rank: number | null;
  consensus_score: number;
  total_mentions: number;
  engines_present: string[];
  engines_missing: string[];
  best_engine: string | null;
  worst_engine: string | null;
  per_engine: Record<string, { rank: number | null; score: number }>;
};

function normalize(name: string): string {
  return name
    .toLowerCase()
    .replace(/^the\s+/, "")          // "The X" → "X"
    .replace(/\s+(llc|inc|ltd|co|corp|restaurant|bar|cafe|grill|kitchen|eatery|bistro|diner)\.?$/i, "") // strip common suffixes
    .replace(/[^\w\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function buildBusinessInsights(args: {
  engines: EngineLeaderboardMap;
  global_leaderboard: GlobalLeaderboardEntry[];
  consensus_leaderboard: ConsensusLeaderboardEntry[];
}): BusinessInsight[] {
  const { engines, global_leaderboard, consensus_leaderboard } = args;
  const allEngineIds = Object.keys(engines);
  const byKey: Record<string, BusinessInsight> = {};

  const ensure = (name: string): BusinessInsight => {
    const key = normalize(name);
    if (!byKey[key]) {
      byKey[key] = {
        name,
        global_rank: null,
        global_score: 0,
        consensus_rank: null,
        consensus_score: 0,
        total_mentions: 0,
        engines_present: [],
        engines_missing: [],
        best_engine: null,
        worst_engine: null,
        per_engine: {},
      };
    }
    return byKey[key];
  };

  global_leaderboard.forEach((entry, i) => {
    const row = ensure(entry.name);
    row.global_rank = i + 1;
    row.global_score = entry.score;
    row.total_mentions = entry.mentions;
  });

  consensus_leaderboard.forEach((entry, i) => {
    const row = ensure(entry.name);
    row.consensus_rank = i + 1;
    row.consensus_score = entry.consensus_score;
  });

  for (const engineId of allEngineIds) {
    const list = engines[engineId] ?? [];
    list.forEach((entry, i) => {
      const row = ensure(entry.name);
      row.per_engine[engineId] = { rank: i + 1, score: entry.score };
    });
  }

  for (const row of Object.values(byKey)) {
    row.engines_present = allEngineIds.filter(
      (id) => row.per_engine[id]?.rank != null
    );
    row.engines_missing = allEngineIds.filter(
      (id) => row.per_engine[id]?.rank == null
    );

    const ranked = row.engines_present
      .map((id) => ({ id, rank: row.per_engine[id].rank! }))
      .sort((a, b) => a.rank - b.rank);
    row.best_engine = ranked[0]?.id ?? null;
    row.worst_engine = ranked[ranked.length - 1]?.id ?? null;

    for (const id of allEngineIds) {
      if (!row.per_engine[id]) row.per_engine[id] = { rank: null, score: 0 };
    }
  }

  return Object.values(byKey).sort((a, b) => {
    const ar = a.global_rank ?? 999;
    const br = b.global_rank ?? 999;
    return ar - br;
  });
}

export function findBusinessByQuery(
  insights: BusinessInsight[],
  query: string
): BusinessInsight | null {
  if (!query.trim()) return null;
  const q = normalize(query);
  const exact = insights.find((i) => normalize(i.name) === q);
  if (exact) return exact;
  const contains = insights.find(
    (i) => normalize(i.name).includes(q) || q.includes(normalize(i.name))
  );
  return contains ?? null;
}
