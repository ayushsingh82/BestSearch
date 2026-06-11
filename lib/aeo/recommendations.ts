import type { AeoRecommendation, AiSurface, AeoSurfaceResult } from "./types";

/**
 * Surface-specific citation acquisition playbooks.
 * Based on engine behavior documented in engines.md and competitor blog analysis.
 */
const SURFACE_PLAYBOOKS: Record<string, AeoRecommendation[]> = {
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
      action: "Seed an authentic thread on the relevant subreddit",
      why: "Perplexity over-weights Reddit in its citation mix. A single upvoted comment can outrank a dozen blog posts for the same query.",
      effort: "quick",
      impact: "high",
    },
    {
      surface: "perplexity",
      action: "Earn fresh press coverage (last 90 days) on a domain with DA 50+",
      why: "Perplexity weights recency heavily. A single recent mention on a cited domain can jump citation share within days.",
      effort: "weeks",
      impact: "medium",
    },
    {
      surface: "perplexity",
      action: "Rank on page 1 of Google/Bing for each target query",
      why: "Perplexity's retrieval layer is essentially Bing/Google. If you're not in the top 10 organic results, Perplexity never retrieves your page.",
      effort: "months",
      impact: "high",
    },
  ],
  chatgpt: [
    {
      surface: "chatgpt",
      action: "Create or expand a Wikipedia article for your brand",
      why: "GPT was trained heavily on Wikipedia. A structured article is the single highest-leverage parametric memory lever — no other action has more impact per hour of effort.",
      effort: "weeks",
      impact: "high",
    },
    {
      surface: "chatgpt",
      action: "Earn long-form coverage in a major publication (Forbes, TechCrunch, Bloomberg, WSJ)",
      why: "Major-outlet articles dominate GPT's training corpus. One quality piece of journalism has more parametric weight than dozens of smaller mentions.",
      effort: "months",
      impact: "high",
    },
    {
      surface: "chatgpt",
      action: "Build sustained brand mentions over 12+ months — not a single press burst",
      why: "GPT memorizes patterns, not isolated events. Repetition across sources over time is what creates a strong entity association in parametric memory.",
      effort: "months",
      impact: "medium",
    },
    {
      surface: "chatgpt",
      action: "Disambiguate your brand name with a descriptor across all web properties",
      why: "GPT defaults to the most prominent entity matching a name. If you share a name with a larger company, use 'YourBrand [Category]' consistently so GPT resolves to you.",
      effort: "weeks",
      impact: "medium",
    },
  ],
  gemini: [
    {
      surface: "gemini",
      action: "Verify and fully enrich your Google Business Profile (photos, hours, posts, reviews)",
      why: "Gemini's knowledge graph overlaps directly with Google's entity data. A fully optimized GBP is the single strongest lever for Gemini citation share.",
      effort: "quick",
      impact: "high",
    },
    {
      surface: "gemini",
      action: "Create a Wikidata item with name, category, website, founding date, and sameAs links",
      why: "Wikidata feeds Google's entity graph, which Gemini was trained on. A Wikidata item makes you a resolvable, unambiguous entity.",
      effort: "quick",
      impact: "high",
    },
    {
      surface: "gemini",
      action: "Add Schema.org JSON-LD (Organization or LocalBusiness) to your homepage",
      why: "Structured markup helps Google's entity extractor link your site to query intent, feeding Gemini's grounding signal.",
      effort: "quick",
      impact: "medium",
    },
    {
      surface: "gemini",
      action: "Win the Google local 3-pack for your primary query",
      why: "Local pack data feeds the same grounding signal Gemini uses. If your competitors are in the 3-pack and you're not, Gemini sees them first.",
      effort: "months",
      impact: "high",
    },
  ],
  ai_overviews: [
    {
      surface: "ai_overviews",
      action: "Add FAQPage schema to every key landing page",
      why: "Frase data: FAQPage schema increases AI Overview inclusion rate by 2.3x. This is the single highest-ROI AEO markup change you can make.",
      effort: "quick",
      impact: "high",
    },
    {
      surface: "ai_overviews",
      action: "Rewrite your opening paragraph to directly answer the query in the first 100–150 words",
      why: "Google's overview extractor pulls verbatim passages. Pages that answer the question immediately — no preamble — are cited at dramatically higher rates.",
      effort: "quick",
      impact: "high",
    },
    {
      surface: "ai_overviews",
      action: "Win a top-3 organic ranking for the target query",
      why: "AI Overviews almost exclusively cite pages already in the top 10 organic results — most often top 3. Without an organic ranking, overview inclusion is near zero.",
      effort: "months",
      impact: "high",
    },
    {
      surface: "ai_overviews",
      action: "Include proprietary statistics or original research data in your content",
      why: "AI engines prefer attributable facts with a clear source. Original stats, survey results, and proprietary data dramatically increase citation probability.",
      effort: "weeks",
      impact: "medium",
    },
  ],
  copilot: [
    {
      surface: "copilot",
      action: "Build Bing organic rankings for these queries",
      why: "Microsoft Copilot is powered by Bing. Without a Bing top-10 ranking, Copilot cannot surface your content.",
      effort: "months",
      impact: "high",
    },
    {
      surface: "copilot",
      action: "Add datePublished and dateModified schema to all pages",
      why: "Bing/Copilot gives extra weight to recently-updated pages with explicit date signals. Undated pages are treated as stale.",
      effort: "quick",
      impact: "medium",
    },
    {
      surface: "copilot",
      action: "Submit your sitemap to Bing Webmaster Tools and verify the site",
      why: "Bing indexes independently from Google. Many sites have strong Google rankings but are under-indexed on Bing — verify and submit.",
      effort: "quick",
      impact: "medium",
    },
  ],
  claude: [
    {
      surface: "claude",
      action: "Get included in comparison articles and 'best of' listicles on high-DA sites",
      why: "Claude's training data skews toward curated, structured content. Listicles and comparison pages on authoritative domains are the primary source Claude cites.",
      effort: "weeks",
      impact: "high",
    },
    {
      surface: "claude",
      action: "Create or expand a Wikipedia article with clearly structured factual sections",
      why: "Wikipedia is heavily represented in Claude's training corpus. A well-structured article with infobox, categories, and references is one of the strongest entity signals.",
      effort: "weeks",
      impact: "high",
    },
    {
      surface: "claude",
      action: "Publish a rich, factual About page (founding story, product details, team, press mentions)",
      why: "Claude builds entity knowledge from dense, factual web pages. A substantive About page with dates, names, and specific facts helps Claude form a strong entity association.",
      effort: "quick",
      impact: "medium",
    },
    {
      surface: "claude",
      action: "Standardize your brand name across every web property (website, social, press, directories)",
      why: "Claude consolidates entity signals across sources. Inconsistent naming (with/without 'The', abbreviations, capitalizations) causes Claude to treat them as different entities.",
      effort: "weeks",
      impact: "medium",
    },
  ],
};

/**
 * Content optimization recommendations — surface-agnostic, based on AEO page tactics.
 * From competitor blog: "five AEO tactics that move citations."
 */
export const CONTENT_OPTIMIZATION_RECS: AeoRecommendation[] = [
  {
    surface: "ai_overviews",
    action: "Restructure your content with a direct-answer paragraph as the opening",
    why: "The first 100-150 words of every page should directly answer the target query. AI engines extract verbatim passages — pages that bury the answer below an introduction are skipped.",
    effort: "quick",
    impact: "high",
  },
  {
    surface: "ai_overviews",
    action: "Increase entity density — name specific people, organizations, products, and places",
    why: "AI engines use named entities to verify content credibility. Vague, marketing-language content without entities scores low for AEO purposes.",
    effort: "quick",
    impact: "medium",
  },
  {
    surface: "ai_overviews",
    action: "Add FAQPage JSON-LD schema to all key pages",
    why: "Frase 2026 data: FAQPage schema increases AI Overview inclusion by 2.3x. It takes 30 minutes to implement and is the highest-ROI AEO markup change.",
    effort: "quick",
    impact: "high",
  },
  {
    surface: "perplexity",
    action: "Include original data, survey results, or proprietary statistics in your content",
    why: "AI engines strongly prefer attributable, citable facts. A page that says 'our study of 500 customers found...' is more likely to be cited than one with generic claims.",
    effort: "weeks",
    impact: "high",
  },
  {
    surface: "chatgpt",
    action: "Add dateModified and datePublished structured data to all content pages",
    why: "Freshness is a primary ranking signal for real-time engines (Perplexity, Copilot) and a trust signal for parametric engines. Undated content is penalized.",
    effort: "quick",
    impact: "medium",
  },
];

/**
 * Returns prioritized AEO recommendations for each surface based on citation share gap.
 * Surfaces with lower share get more recommendations and higher-priority actions surfaced first.
 */
export function getAeoRecommendations(
  surfaceResults: AeoSurfaceResult[]
): { surface: AiSurface; share: number; trust_index: number; recommendations: AeoRecommendation[] }[] {
  return surfaceResults.map((sr) => {
    const playbook = (SURFACE_PLAYBOOKS[sr.surface] ?? []) as AeoRecommendation[];
    const share = sr.overall_citation_share;

    // More recs for lower-performing surfaces
    const recCount = share < 30 ? 4 : share < 60 ? 3 : 2;

    return {
      surface: sr.surface,
      share,
      trust_index: sr.ai_trust_index,
      recommendations: playbook.slice(0, recCount),
    };
  });
}

/**
 * Flat list of all recommendations sorted by impact + effort (quick/high first).
 */
export function prioritizedAeoActions(surfaceResults: AeoSurfaceResult[]): AeoRecommendation[] {
  const grouped = getAeoRecommendations(surfaceResults);
  grouped.sort((a, b) => a.share - b.share);  // lowest share = highest priority
  return grouped.flatMap((g) => g.recommendations);
}
