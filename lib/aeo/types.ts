export type AiSurface =
  | "chatgpt"
  | "perplexity"
  | "gemini"
  | "ai_overviews"
  | "copilot"
  | "claude";

export type PromptCluster = {
  id: string;
  label: string;
  prompts: string[];
  funnel_stage: "awareness" | "comparison" | "decision";
};

/** Enriched per-mention data — beyond just "was the brand cited?" */
export type MentionSentimentDetail = {
  prompt: string;
  sentiment: "positive" | "neutral" | "negative";
  recommendation_strength: "explicit" | "passive" | "none";
  position_type: "primary" | "secondary" | "reference";
  context_snippet: string;
  ai_trust_contribution: number;  // contribution to AI Trust Index™ for this mention
};

/** Result of running a prompt cluster across AI surfaces */
export type CitationShareResult = {
  cluster_id: string;
  surface: AiSurface;
  citation_share: number;          // 0–1 fraction of prompts where brand was cited
  prompts_cited: string[];
  prompts_missing: string[];
  competitor_leaders: { brand: string; share: number }[];
  mention_details: MentionSentimentDetail[];
  ai_trust_index: number;          // 0–100 AI Trust Index™ for this cluster+surface
  scanned_at: string;
};

/** AEO readiness score for a single content page */
export type AeoContentScore = {
  url: string;
  overall_score: number;           // 0–100
  has_direct_answer_lede: boolean; // first 100-150 words answer the query directly
  entity_density: number;          // named entities per 100 words
  has_faq_schema: boolean;         // FAQPage schema = 2.3x AI Overview inclusion
  has_article_schema: boolean;
  has_original_data: boolean;      // proprietary stats, survey results, etc.
  last_updated_days_ago: number | null;
  issues: string[];
};

/** Engine-specific action to improve AEO citation share */
export type AeoRecommendation = {
  surface: AiSurface;
  action: string;
  why: string;
  effort: "quick" | "weeks" | "months";
  impact: "high" | "medium";
};

/** AI Authority Gap™ — domains that AI trusts and cites for competitors but not for our brand */
export type AuthorityGapEntry = {
  domain: string;
  authority_weight: number;
  cited_by_competitors: number;
  competitor_names: string[];
  action: string;
  priority: "critical" | "high" | "medium";
};

/** Full AEO scan result per surface + mention quality summary */
export type AeoSurfaceResult = {
  surface: AiSurface;
  overall_citation_share: number;        // 0–100 %
  ai_trust_index: number;                // 0–100
  mention_quality: {
    explicit_count: number;
    passive_count: number;
    negative_count: number;
    primary_count: number;
    secondary_count: number;
    reference_count: number;
    quality_score: number;               // 0–100
  };
  cluster_results: CitationShareResult[];
  authority_gaps: AuthorityGapEntry[];
  concentration_index: number;           // 0–1: how concentrated citations are
  top_cited_domains: { domain: string; count: number; weight: number }[];
};
