import type { BusinessInsight } from "@/lib/geo/keywordInsights";

export type EngineId = "perplexity" | "openai" | "gemini" | string;

export type Recommendation = {
  engine: EngineId;
  priority: "high" | "medium" | "low";
  action: string;
  why: string;
};

const ENGINE_LABEL: Record<string, string> = {
  perplexity: "Perplexity",
  openai: "GPT-4o mini",
  gemini: "Gemini",
  claude: "Claude",
};

export function engineLabel(id: string): string {
  return ENGINE_LABEL[id] ?? id;
}

/**
 * Plain-English summary of why a business sits where it does on the leaderboard.
 * No external calls — pure derived facts from the scan.
 */
export function explainRanking(b: BusinessInsight, totalEngines: number): string[] {
  const reasons: string[] = [];

  if (b.global_rank === 1) {
    reasons.push(
      `Ranks #1 globally with ${b.global_score} points across ${b.total_mentions} mentions.`
    );
  } else if (b.global_rank != null) {
    reasons.push(
      `Ranks #${b.global_rank} globally with ${b.global_score} points and ${b.total_mentions} mentions.`
    );
  }

  const coverage = b.engines_present.length;
  if (coverage === totalEngines && totalEngines > 1) {
    reasons.push(
      `Appears in all ${totalEngines} engines — strong consensus, hard to displace.`
    );
  } else if (coverage > 0) {
    reasons.push(
      `Appears in ${coverage}/${totalEngines} engines (${b.engines_present
        .map(engineLabel)
        .join(", ")}). Missing from ${b.engines_missing.map(engineLabel).join(", ") || "none"}.`
    );
  }

  if (b.best_engine && b.per_engine[b.best_engine]?.rank != null) {
    reasons.push(
      `Strongest on ${engineLabel(b.best_engine)} at rank ${b.per_engine[b.best_engine].rank}.`
    );
  }

  if (
    b.worst_engine &&
    b.worst_engine !== b.best_engine &&
    b.per_engine[b.worst_engine]?.rank != null
  ) {
    reasons.push(
      `Weakest on ${engineLabel(b.worst_engine)} at rank ${b.per_engine[b.worst_engine].rank} — biggest single opportunity.`
    );
  }

  return reasons;
}

/**
 * Engine-specific GEO levers, keyed off where a target is weakest. See md/engines.md.
 */
const ENGINE_LEVERS: Record<string, { action: string; why: string }[]> = {
  perplexity: [
    {
      action: "Get listed in a top-ranked 'best of' listicle for this query (Eater, TimeOut, local blogs).",
      why: "Perplexity summarizes the top organic SEO results — listicles are pre-structured for citation.",
    },
    {
      action: "Seed a Reddit thread on the relevant local subreddit recommending the business.",
      why: "Perplexity over-weights Reddit. A single upvoted comment can outrank a dozen blog posts.",
    },
    {
      action: "Earn one piece of fresh press (last 6 months) on a high-DA site.",
      why: "Perplexity favors recent content over older mentions.",
    },
    {
      action: "Make sure the business ranks in the top 3 Google results for the exact query.",
      why: "Perplexity's retrieval layer is essentially Bing/Google. If you're not on page 1, you're invisible.",
    },
  ],
  openai: [
    {
      action: "Create a Wikipedia entry (or Wikidata if Wikipedia is too borderline).",
      why: "GPT was trained heavily on Wikipedia — it's the single biggest parametric-memory lever.",
    },
    {
      action: "Earn long-form journalism coverage (NYT, Guardian, Forbes, Bloomberg).",
      why: "Major-outlet articles dominate GPT's training corpus.",
    },
    {
      action: "Build sustained mentions over 12+ months, not a single press burst.",
      why: "GPT memorizes patterns, not events. Repetition beats recency in no-browse mode.",
    },
    {
      action: "Disambiguate the brand name from larger entities with the same name.",
      why: "GPT defaults to the most prominent training-time entity. Distinctive naming wins.",
    },
  ],
  gemini: [
    {
      action: "Fully verify and enrich the Google Business Profile (photos, hours, reviews, posts).",
      why: "Gemini's knowledge graph overlaps directly with Google's. GBP is the strongest single signal.",
    },
    {
      action: "Add a Wikidata entry tied to the business name.",
      why: "Wikidata feeds Google's entity graph, which Gemini was trained on.",
    },
    {
      action: "Add Schema.org LocalBusiness / Restaurant markup to the site.",
      why: "Helps Google's entity extractor link the business to the query intent.",
    },
    {
      action: "Win Google's local pack (the 3-pack 'near me' results) for the query.",
      why: "Local pack data feeds the same grounding signal Gemini uses.",
    },
  ],
  claude: [
    {
      action: "Get mentioned in authoritative long-form content and comparison articles.",
      why: "Claude's training data skews toward curated, high-quality web content. Listicles and comparison pages on high-DA sites are the primary source.",
    },
    {
      action: "Create or expand a Wikipedia article with clearly structured sections.",
      why: "Wikipedia is heavily represented in Claude's training corpus — a well-structured article is one of the strongest single levers.",
    },
    {
      action: "Build an 'About' or brand page with rich factual content (founding story, product details, awards).",
      why: "Claude learns entity facts from structured, factual web pages. Dense brand pages aid entity recognition.",
    },
    {
      action: "Earn mentions across diverse high-quality sources over time (not a single burst).",
      why: "Claude consolidates repeated, consistent signals. A single press hit matters less than sustained cross-source coverage.",
    },
  ],
};

/**
 * Generate concrete outranking recommendations.
 *
 * Two modes:
 *   - If `target` is provided and is on the board: prioritize levers for the engines where the target is weakest.
 *   - If `target` is provided but missing entirely: return "get on the board" recommendations across all engines.
 *   - If no target: return a general top-of-funnel playbook keyed off the consensus leader.
 */
export function outrankingTips(args: {
  target: BusinessInsight | null;
  leader: BusinessInsight | null;
  allEngines: string[];
}): Recommendation[] {
  const { target, leader, allEngines } = args;
  const recs: Recommendation[] = [];

  if (target && leader && target.name !== leader.name) {
    const gapEngines = allEngines.filter((e) => {
      const targetRank = target.per_engine[e]?.rank;
      const leaderRank = leader.per_engine[e]?.rank;
      if (leaderRank == null) return false;
      if (targetRank == null) return true;
      return targetRank > leaderRank;
    });
    for (const engine of gapEngines) {
      const levers = ENGINE_LEVERS[engine] ?? [];
      const targetRank = target.per_engine[engine]?.rank;
      const isMissing = targetRank == null;
      levers.slice(0, isMissing ? 3 : 2).forEach((lever, i) => {
        recs.push({
          engine,
          priority: isMissing ? "high" : i === 0 ? "high" : "medium",
          action: lever.action,
          why:
            (isMissing
              ? `You don't appear on ${engineLabel(engine)} at all, while "${leader.name}" ranks #${leader.per_engine[engine]?.rank}. `
              : `You're at rank ${targetRank} on ${engineLabel(engine)}; "${leader.name}" is at #${leader.per_engine[engine]?.rank}. `) +
            lever.why,
        });
      });
    }
    return recs;
  }

  if (target && !leader) {
    for (const engine of allEngines) {
      const levers = ENGINE_LEVERS[engine] ?? [];
      levers.slice(0, 2).forEach((lever, i) => {
        recs.push({
          engine,
          priority: i === 0 ? "high" : "medium",
          action: lever.action,
          why: lever.why,
        });
      });
    }
    return recs;
  }

  for (const engine of allEngines) {
    const levers = ENGINE_LEVERS[engine] ?? [];
    const top = levers[0];
    if (top) {
      recs.push({
        engine,
        priority: "high",
        action: top.action,
        why: top.why,
      });
    }
  }
  return recs;
}
