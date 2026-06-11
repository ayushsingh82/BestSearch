export type {
  AiSurface,
  PromptCluster,
  CitationShareResult,
  AeoContentScore,
  AeoRecommendation,
} from "./types";

export { buildPromptClusters, FUNNEL_LABELS } from "./promptClusters";
export {
  runClusterOnSurface,
  runAeoScan,
  aggregateClusterShare,
  computeAeoScore,
} from "./citationShare";
export { scorePageAeo } from "./contentScorer";
export { getAeoRecommendations, prioritizedAeoActions } from "./recommendations";
