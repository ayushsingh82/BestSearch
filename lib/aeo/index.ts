/**
 * AEO — Answer Engine Optimization module (Phase 6)
 *
 * Status: PLANNING — types defined, implementation pending.
 *
 * What this module will expose when built:
 *   - runPromptCluster(cluster, surfaces) → CitationShareResult[]
 *   - scorePageAeo(url) → AeoContentScore
 *   - getAeoRecommendations(score, citationGap) → AeoRecommendation[]
 *
 * See planning.md Phase 6 for full feature list.
 * See lib/aeo/types.ts for data shape definitions.
 */

export type {
  AiSurface,
  PromptCluster,
  CitationShareResult,
  AeoContentScore,
  AeoRecommendation,
} from "./types";
