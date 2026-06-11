/**
 * AEO (Answer Engine Optimization) — type definitions.
 * These types define the shape of data we'll collect once AEO tracking is built.
 *
 * Build order (from planning.md Phase 6):
 *   1. PromptCluster + CitationShareResult — core tracking types
 *   2. AeoContentScore — page-level AEO readiness scoring
 *   3. AeoRecommendation — close the tracker-to-optimizer gap
 *   4. MentionSentimentDetail — granular sentiment beyond positive/negative
 */

export type AiSurface =
  | "chatgpt"
  | "perplexity"
  | "gemini"
  | "ai_overviews"
  | "copilot"
  | "claude";

export type PromptCluster = {
  id: string;
  label: string;                   // e.g. "best CRM for startups"
  prompts: string[];               // the actual prompt variations to run
  funnel_stage: "awareness" | "comparison" | "decision";
};

/** Result of running a prompt cluster across AI surfaces */
export type CitationShareResult = {
  cluster_id: string;
  surface: AiSurface;
  citation_share: number;          // 0–1 fraction of prompts where brand was cited
  prompts_cited: string[];
  prompts_missing: string[];
  competitor_leaders: { brand: string; share: number }[];
  scanned_at: string;
};

/** AEO readiness score for a single content page */
export type AeoContentScore = {
  url: string;
  overall_score: number;           // 0–100
  has_direct_answer_lede: boolean; // first 150 words answer the query directly
  entity_density: number;          // named entities per 100 words
  has_faq_schema: boolean;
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
