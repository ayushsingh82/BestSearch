import type { AeoRecommendation, AiSurface, CitationShareResult } from "./types";

const SURFACE_PLAYBOOKS: Record<AiSurface, AeoRecommendation[]> = {
  perplexity: [
    {
      surface: "perplexity",
      action: "Get listed in a top-ranked 'best of' listicle on a high-DA site",
      why: "Perplexity summarizes live search results. Listicles on authoritative domains are pre-structured for citation — one placement can move citation share 15–25%.",
      effort: "weeks",
      impact: "high",
    },
    {
      surface: "perplexity",
      action: "Seed a thread on the relevant subreddit recommending your brand",
      why: "Perplexity over-weights Reddit in its citation mix. A single upvoted comment can outrank a dozen blog posts.",
      effort: "quick",
      impact: "high",
    },
    {
      surface: "perplexity",
      action: "Earn fresh press coverage (last 90 days) on a domain with DA 50+",
      why: "Perplexity weights recency. A single recent mention on a cited domain can jump citation share in days.",
      effort: "weeks",
      impact: "medium",
    },
    {
      surface: "perplexity",
      action: "Ensure you rank on page 1 of Google/Bing for this query",
      why: "Perplexity's retrieval layer queries Bing/Google. If you're not in the top 10, Perplexity never sees your page.",
      effort: "months",
      impact: "high",
    },
  ],
  chatgpt: [
    {
      surface: "chatgpt",
      action: "Create or expand a Wikipedia article for your brand",
      why: "GPT was trained heavily on Wikipedia. A structured article is the single highest-leverage parametric memory lever.",
      effort: "weeks",
      impact: "high",
    },
    {
      surface: "chatgpt",
      action: "Earn long-form coverage in a major publication (Forbes, TechCrunch, Bloomberg)",
      why: "Major-outlet articles dominate GPT's training corpus. One piece of quality journalism has more parametric weight than dozens of smaller mentions.",
      effort: "months",
      impact: "high",
    },
    {
      surface: "chatgpt",
      action: "Build sustained brand mentions over 12+ months, not a single press burst",
      why: "GPT memorizes patterns, not isolated events. Repetition across sources is what creates a strong entity association.",
      effort: "months",
      impact: "medium",
    },
  ],
  gemini: [
    {
      surface: "gemini",
      action: "Verify and fully enrich your Google Business Profile",
      why: "Gemini's knowledge graph overlaps directly with Google's entity data. GBP is the single strongest lever for Gemini citation share.",
      effort: "quick",
      impact: "high",
    },
    {
      surface: "gemini",
      action: "Create a Wikidata item with name, category, website, and founding date",
      why: "Wikidata feeds Google's entity graph, which Gemini was trained on. A Wikidata item makes you a resolvable entity.",
      effort: "quick",
      impact: "high",
    },
    {
      surface: "gemini",
      action: "Add Schema.org JSON-LD (Organization or LocalBusiness) to your homepage",
      why: "Structured markup helps Google's entity extractor link your site to query intent, which feeds Gemini's grounding signal.",
      effort: "quick",
      impact: "medium",
    },
  ],
  ai_overviews: [
    {
      surface: "ai_overviews",
      action: "Add FAQ schema to your key landing pages",
      why: "Google AI Overviews heavily cite pages with FAQPage structured data. This is the most direct signal for overview inclusion.",
      effort: "quick",
      impact: "high",
    },
    {
      surface: "ai_overviews",
      action: "Write a direct-answer lede: first 150 words must answer the query",
      why: "Google's overview extractor pulls verbatim passages. Pages that answer the question immediately are cited more than those that bury the answer.",
      effort: "quick",
      impact: "high",
    },
    {
      surface: "ai_overviews",
      action: "Win a top-3 ranking for the exact query in organic search",
      why: "AI Overviews almost exclusively cite pages that already rank in the top 10 — usually top 3.",
      effort: "months",
      impact: "high",
    },
  ],
  copilot: [
    {
      surface: "copilot",
      action: "Ensure your brand has consistent Bing search rankings for these queries",
      why: "Copilot is powered by Bing. If you don't rank in Bing's index, Copilot can't surface you.",
      effort: "months",
      impact: "high",
    },
    {
      surface: "copilot",
      action: "Add datePublished and dateModified schema markup to all pages",
      why: "Bing/Copilot gives extra weight to recently-updated pages with explicit date signals.",
      effort: "quick",
      impact: "medium",
    },
  ],
  claude: [
    {
      surface: "claude",
      action: "Get mentioned in comparison articles and 'best of' listicles on high-DA sites",
      why: "Claude's training data skews toward curated, structured content. Listicles and comparison pages are the primary source Claude pulls facts from.",
      effort: "weeks",
      impact: "high",
    },
    {
      surface: "claude",
      action: "Create or expand a Wikipedia article with structured factual sections",
      why: "Wikipedia is heavily represented in Claude's training corpus — a well-structured article is one of the strongest entity signals.",
      effort: "weeks",
      impact: "high",
    },
    {
      surface: "claude",
      action: "Publish a rich, factual About page (founding story, product details, awards)",
      why: "Claude builds entity knowledge from dense, factual web pages. A substantive About page helps Claude form a strong entity association.",
      effort: "quick",
      impact: "medium",
    },
  ],
};

/**
 * Returns prioritized AEO recommendations for a given surface based on citation share gap.
 * Surfaces with lower share get more recommendations and higher priority.
 */
export function getAeoRecommendations(
  results: CitationShareResult[],
  surfaces: AiSurface[]
): { surface: AiSurface; share: number; recommendations: AeoRecommendation[] }[] {
  return surfaces.map((surface) => {
    const surfaceResults = results.filter((r) => r.surface === surface);
    const avgShare =
      surfaceResults.length > 0
        ? surfaceResults.reduce((s, r) => s + r.citation_share, 0) / surfaceResults.length
        : 0;

    const playbook = SURFACE_PLAYBOOKS[surface] ?? [];
    const count = avgShare < 0.3 ? 3 : avgShare < 0.6 ? 2 : 1;

    return {
      surface,
      share: Math.round(avgShare * 100),
      recommendations: playbook.slice(0, count),
    };
  });
}

/**
 * Flat priority list sorted by share gap (lowest share → highest priority).
 */
export function prioritizedAeoActions(
  results: CitationShareResult[],
  surfaces: AiSurface[]
): AeoRecommendation[] {
  const grouped = getAeoRecommendations(results, surfaces);
  grouped.sort((a, b) => a.share - b.share);
  return grouped.flatMap((g) => g.recommendations);
}
