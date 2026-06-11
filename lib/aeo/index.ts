export type {
  AiSurface,
  PromptCluster,
  CitationShareResult,
  MentionSentimentDetail,
  AeoContentScore,
  AeoRecommendation,
  AuthorityGapEntry,
  AeoSurfaceResult,
} from "./types";

export { buildPromptClusters, FUNNEL_LABELS } from "./promptClusters";
export { buildIndustryPromptClusters, detectIndustry, INDUSTRY_LABELS } from "./industryPrompts";
export { runClusterOnSurface, runAeoScan, aggregateClusterShare, computeAeoScore } from "./citationShare";
export { scorePageAeo } from "./contentScorer";
export { getAeoRecommendations, prioritizedAeoActions, CONTENT_OPTIMIZATION_RECS } from "./recommendations";
export { AUTHORITY_WEIGHTS, getDomainWeight, computeAiTrustIndex } from "./authorityWeights";
export { enrichMention, summarizeMentionQuality } from "./mentionEnrichment";
export { computeAuthorityGap } from "./authorityGap";
