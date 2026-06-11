import type { BusinessInsight } from "@/lib/geo/keywordInsights";
import type { CitationIntelligence } from "@/lib/geo/citationAggregator";

export type RootCause = {
  cause: string;
  evidence: string;
  fix: string;
  effort: "quick" | "weeks" | "months";
  impact: "high" | "medium" | "low";
};

export type EngineSpecificDiagnosis = {
  engine: string;
  how_it_works: string;
  root_causes: RootCause[];
};

export type LeaderProfile = {
  name: string;
  engines_present: number;
  total_engines: number;
  signals: string[];
};

export type PriorityAction = {
  rank: number;
  action: string;
  engine: string;
  effort: string;
  impact: "high" | "medium";
};

export type MissingDiagnosis = {
  target_name: string;
  engines_missing: string[];
  engines_present: string[];
  leader: LeaderProfile | null;
  engine_diagnoses: EngineSpecificDiagnosis[];
  priority_actions: PriorityAction[];
};

const ENGINE_HOW_IT_WORKS: Record<string, string> = {
  perplexity:
    "Perplexity runs a live web search for each query, reads the top results, and summarises them. If you're not in the pages it retrieves, you don't exist to it.",
  openai:
    "GPT answers from memory baked in during training — it has no internet access unless Browse mode is on. Brands appear because they were mentioned repeatedly in Wikipedia, news archives, and high-DA content before the training cutoff.",
  gemini:
    "Gemini grounds its answers in Google's knowledge graph and, for some queries, real-time Search. Brands show up because they have a verified Google Business Profile, a Wikidata entity, and structured markup on their site.",
  claude:
    "Claude answers from parametric memory built during training. It favours authoritative, factual web content — Wikipedia, comparison articles, and curated long-form pieces on high-DA sites. It has no live web access in standard mode.",
};

function buildPerplexityDiagnosis(
  targetName: string,
  leader: BusinessInsight | null,
  citationIntel?: CitationIntelligence
): RootCause[] {
  const causes: RootCause[] = [];

  // Gap domains from citation intelligence are the strongest evidence
  if (citationIntel?.has_citations && citationIntel.gap_domains.length > 0) {
    const topGap = citationIntel.gap_domains.slice(0, 3);
    causes.push({
      cause: "Not present in the sources Perplexity is citing",
      evidence: `Perplexity is pulling from ${topGap.map((g) => g.domain).join(", ")} — domains that mention competitors but not "${targetName}".`,
      fix: `Get listed on ${topGap[0]?.domain ?? "those domains"} first. Even one mention in a cited source can move the needle.`,
      effort: "weeks",
      impact: "high",
    });
  } else if (citationIntel?.has_citations && citationIntel.top_domains.length > 0) {
    const topDomains = citationIntel.top_domains.slice(0, 3).map((d) => d.domain).join(", ");
    causes.push({
      cause: "Not present in the sources Perplexity is citing",
      evidence: `Top citation sources for this query are ${topDomains}. "${targetName}" does not appear in responses sourced from these domains.`,
      fix: "Reach out to editors on these sites to get listed in their roundups or 'best of' articles.",
      effort: "weeks",
      impact: "high",
    });
  }

  causes.push({
    cause: "Not ranking in Google/Bing for this query",
    evidence:
      "Perplexity's retrieval layer queries Bing and Google. If you're not on page 1 for these search terms, Perplexity never sees your site.",
    fix: "Run SEO for the exact query used. Check rankings and fix technical SEO, title tags, and backlinks first.",
    effort: "months",
    impact: "high",
  });

  if (leader) {
    causes.push({
      cause: "No recent coverage (last 6 months)",
      evidence: `"${leader.name}" is likely getting cited because it has fresh web content. Perplexity weights recent sources heavily.`,
      fix: "Earn or publish content in the last 90 days — a press mention, blog post, or review on a cited domain.",
      effort: "weeks",
      impact: "medium",
    });
  }

  causes.push({
    cause: "No presence on Reddit or Quora in this topic",
    evidence:
      "Perplexity heavily over-weights Reddit in its citation mix. A single upvoted comment on the right subreddit can outrank a dozen blog posts.",
    fix: "Seed a thread on the relevant subreddit. Answer a question that naturally leads to recommending the brand.",
    effort: "quick",
    impact: "medium",
  });

  return causes;
}

function buildOpenAIDiagnosis(
  targetName: string,
  leader: BusinessInsight | null
): RootCause[] {
  const causes: RootCause[] = [];

  causes.push({
    cause: "No Wikipedia page",
    evidence: `GPT was trained heavily on Wikipedia. "${targetName}" likely has no article — ${leader ? `"${leader.name}" almost certainly does` : "the brands that appear almost always do"}.`,
    fix: 'Create a Wikipedia article that meets notability guidelines. If that\'s borderline, create a Wikidata item — it feeds GPT\'s entity recognition even without a full article.',
    effort: "weeks",
    impact: "high",
  });

  causes.push({
    cause: "No mentions in major publications",
    evidence:
      "GPT's training corpus is dominated by NYT, Forbes, Bloomberg, Guardian, and similar outlets. Brands mentioned repeatedly in these archives get memorised.",
    fix: "Earn one piece of long-form coverage on a high-DA outlet. A single Forbes or TechCrunch feature has more parametric weight than dozens of smaller mentions.",
    effort: "months",
    impact: "high",
  });

  causes.push({
    cause: "Brand name is too generic or ambiguous",
    evidence:
      `GPT defaults to the most prominent entity that matches a name. If "${targetName}" shares its name with a larger company, GPT will surface the bigger one.`,
    fix: 'Consistently use a distinctive brand name across all web properties. Add a disambiguating descriptor in titles (e.g., "BrandName [City]" or "BrandName [Category] Platform").',
    effort: "weeks",
    impact: "medium",
  });

  causes.push({
    cause: "Insufficient mention frequency across training data",
    evidence:
      "GPT memorises patterns, not isolated events. A single press burst doesn't stick — repeated mentions over 12+ months do.",
    fix: "Build a sustained content and PR calendar over the next 6–12 months rather than chasing one big hit.",
    effort: "months",
    impact: "medium",
  });

  return causes;
}

function buildGeminiDiagnosis(
  targetName: string,
  leader: BusinessInsight | null
): RootCause[] {
  const causes: RootCause[] = [];

  causes.push({
    cause: "No Google Business Profile (or unverified)",
    evidence: `Gemini's knowledge graph overlaps directly with Google's local data. ${leader ? `"${leader.name}" is almost certainly verified on GBP` : "Every brand that appears in Gemini answers is typically GBP-verified"}.`,
    fix: "Claim and fully verify the Google Business Profile. Add photos, hours, a description, and post at least monthly. This is the single highest-leverage lever for Gemini.",
    effort: "quick",
    impact: "high",
  });

  causes.push({
    cause: "No Wikidata entity",
    evidence:
      "Wikidata feeds Google's entity graph, which is what Gemini was trained on. Without a Wikidata item, Gemini can't resolve the brand as a distinct entity.",
    fix: `Create a Wikidata item for "${targetName}" with name, category, website, founding date, and location. Link it to the Wikipedia article if one exists.`,
    effort: "quick",
    impact: "high",
  });

  causes.push({
    cause: "No Schema.org structured markup on the website",
    evidence:
      "Schema.org LocalBusiness (or Product/Organization) markup helps Google's entity extractor link the website to the query intent, which feeds Gemini's grounding.",
    fix: "Add Schema.org JSON-LD to the homepage with name, URL, address, telephone, and sameAs links to Wikipedia/Wikidata.",
    effort: "quick",
    impact: "medium",
  });

  causes.push({
    cause: "Not winning the Google local 3-pack",
    evidence: `Google's local pack data is a strong grounding signal for Gemini on location-based queries. ${leader ? `"${leader.name}" likely ranks in the 3-pack.` : ""}`,
    fix: "Focus on Google Maps ranking: earn reviews, build local citations, and optimise the GBP category.",
    effort: "months",
    impact: "medium",
  });

  return causes;
}

function buildClaudeDiagnosis(
  targetName: string,
  leader: BusinessInsight | null
): RootCause[] {
  return [
    {
      cause: "No Wikipedia article",
      evidence: `Wikipedia is heavily represented in Claude's training data. ${leader ? `"${leader.name}" almost certainly has one.` : "Brands that appear typically have structured Wikipedia entries."}`,
      fix: "Create a Wikipedia article meeting notability guidelines, or a Wikidata item as a fallback. Include: founding date, category, key facts.",
      effort: "weeks",
      impact: "high",
    },
    {
      cause: "Missing from comparison and 'best of' articles",
      evidence: `Claude's training skews toward curated, structured content. "${targetName}" is likely absent from the listicles and comparison pages Claude pulls facts from.`,
      fix: "Reach out to authors of existing 'best of' articles in this category and ask to be included. These pages are what Claude references.",
      effort: "weeks",
      impact: "high",
    },
    {
      cause: "Thin factual web presence",
      evidence:
        "Claude builds entity knowledge from dense, factual pages — About pages, product pages, press coverage. If the brand's web footprint is thin, Claude won't form a strong entity association.",
      fix: "Publish a rich About page: founding story, product details, team, press mentions. Make it factual and structured, not marketing copy.",
      effort: "quick",
      impact: "medium",
    },
    {
      cause: "Inconsistent brand name across the web",
      evidence:
        "Claude consolidates entity signals across sources. If the brand name varies (with/without 'The', different capitalisation, abbreviations), Claude treats them as different entities.",
      fix: "Standardise the brand name across every web property: website, social profiles, press mentions, directories.",
      effort: "weeks",
      impact: "medium",
    },
  ];
}

function buildLeaderProfile(
  leader: BusinessInsight,
  totalEngines: number
): LeaderProfile {
  const signals: string[] = [];
  if (leader.per_engine["perplexity"]?.rank != null) {
    signals.push("Listed in sources Perplexity cites (high-DA sites, Reddit, listicles)");
  }
  if (leader.per_engine["openai"]?.rank != null) {
    signals.push("In GPT training data — likely has Wikipedia and major press coverage");
  }
  if (leader.per_engine["gemini"]?.rank != null) {
    signals.push("In Google's knowledge graph — verified GBP, Wikidata entity, structured markup");
  }
  if (signals.length === 0) {
    signals.push("Strong presence across multiple AI citation sources");
  }
  return {
    name: leader.name,
    engines_present: leader.engines_present.length,
    total_engines: totalEngines,
    signals,
  };
}

export function diagnoseMissingBrand(args: {
  targetName: string;
  allEngines: string[];
  insights: BusinessInsight[];
  citationIntelligence?: CitationIntelligence;
}): MissingDiagnosis | null {
  const { targetName, allEngines, insights, citationIntelligence } = args;

  if (!targetName.trim() || insights.length === 0) return null;

  // Find which engines the target is missing from and present on
  const t = insights.find(
    (i) =>
      i.name.toLowerCase().includes(targetName.toLowerCase()) ||
      targetName.toLowerCase().includes(i.name.toLowerCase())
  );

  const engines_present: string[] = t ? t.engines_present : [];
  const engines_missing: string[] = t
    ? allEngines.filter((e) => !t.engines_present.includes(e))
    : allEngines;

  if (engines_missing.length === 0) return null; // brand is present everywhere, no diagnosis needed

  const leader = insights[0] ?? null;
  const leaderProfile =
    leader && leader.name.toLowerCase() !== targetName.toLowerCase()
      ? buildLeaderProfile(leader, allEngines.length)
      : null;

  const engine_diagnoses: EngineSpecificDiagnosis[] = engines_missing.map((engine) => {
    let root_causes: RootCause[];
    if (engine === "perplexity") {
      root_causes = buildPerplexityDiagnosis(targetName, leader, citationIntelligence);
    } else if (engine === "openai") {
      root_causes = buildOpenAIDiagnosis(targetName, leader);
    } else if (engine === "gemini") {
      root_causes = buildGeminiDiagnosis(targetName, leader);
    } else if (engine === "claude") {
      root_causes = buildClaudeDiagnosis(targetName, leader);
    } else {
      root_causes = [];
    }
    return {
      engine,
      how_it_works: ENGINE_HOW_IT_WORKS[engine] ?? "",
      root_causes,
    };
  });

  // Build a flat priority action list — surface the quick/high-impact items first
  const allCauses = engine_diagnoses.flatMap((d) =>
    d.root_causes.map((c) => ({ ...c, engine: d.engine }))
  );

  const effortOrder: Record<RootCause["effort"], number> = { quick: 0, weeks: 1, months: 2 };
  const impactOrder: Record<RootCause["impact"], number> = { high: 0, medium: 1, low: 2 };

  const sorted = allCauses
    .filter((c) => c.impact !== "low")
    .sort((a, b) => {
      const impactDiff = impactOrder[a.impact] - impactOrder[b.impact];
      if (impactDiff !== 0) return impactDiff;
      return effortOrder[a.effort] - effortOrder[b.effort];
    });

  const priority_actions: PriorityAction[] = sorted.slice(0, 6).map((c, i) => ({
    rank: i + 1,
    action: c.fix,
    engine: c.engine,
    effort: c.effort === "quick" ? "1–3 days" : c.effort === "weeks" ? "2–4 weeks" : "1–3 months",
    impact: c.impact === "high" ? "high" : "medium",
  }));

  return {
    target_name: targetName,
    engines_missing,
    engines_present,
    leader: leaderProfile,
    engine_diagnoses,
    priority_actions,
  };
}
