/**
 * Enriches a brand mention found in an AI response with:
 * - sentiment (positive / neutral / negative)
 * - recommendation_strength (explicit / passive / none)
 * - position_type (primary / secondary / reference)
 *
 * Mirrors the intelligence layer described in planning docs:
 * "shifts the insight from 'am I mentioned?' to 'am I the recommended choice?'"
 */

export type MentionSentiment = "positive" | "neutral" | "negative";
export type RecommendationStrength = "explicit" | "passive" | "none";
export type PositionType = "primary" | "secondary" | "reference";

export type EnrichedMention = {
  brand: string;
  sentiment: MentionSentiment;
  recommendation_strength: RecommendationStrength;
  position_type: PositionType;
  context_snippet: string;
};

const NEGATIVE_SIGNALS = [
  "avoid", "skip", "not recommended", "not worth", "mediocre",
  "disappointing", "terrible", "overrated", "beware", "stay away",
  "would not recommend", "subpar", "below average", "poor quality",
  "worst", "steer clear", "bad choice", "unreliable", "buggy",
  "expensive for what it is", "lacks features", "limited", "weak",
];

const NEUTRAL_SIGNALS = [
  "also available", "another option", "you could consider", "some people use",
  "it depends", "not for everyone", "alternative to", "similar to",
];

const EXPLICIT_RECOMMENDATION_SIGNALS = [
  "best ", "top pick", "highly recommend", "we recommend", "i recommend",
  "#1 ", "number one", "go-to", "gold standard", "industry leader",
  "leading ", "excellent", "outstanding", "perfect for", "ideal for",
  "the best option", "first choice", "top choice", "strongly recommend",
];

const PRIMARY_POSITION_SIGNALS = [
  "the best", "top pick", "#1", "number one", "our top", "we recommend",
  "the leading", "the go-to", "most popular", "first choice", "winner",
];

const REFERENCE_ONLY_SIGNALS = [
  "such as", "including", "like ", "for example", "e.g.", "for instance",
  "among others", "one of many", "as well as", "also",
];

function extractSnippet(response: string, brand: string): string {
  const idx = response.toLowerCase().indexOf(brand.toLowerCase());
  if (idx === -1) return "";
  const start = Math.max(0, idx - 80);
  const end = Math.min(response.length, idx + brand.length + 120);
  return response.slice(start, end).replace(/\n+/g, " ").trim();
}

export function enrichMention(brand: string, response: string): EnrichedMention {
  const snippet = extractSnippet(response, brand);
  const context = snippet.toLowerCase();

  // Sentiment
  let sentiment: MentionSentiment = "positive";
  if (NEGATIVE_SIGNALS.some((s) => context.includes(s))) {
    sentiment = "negative";
  } else if (NEUTRAL_SIGNALS.some((s) => context.includes(s))) {
    sentiment = "neutral";
  }

  // Recommendation strength
  let recommendation_strength: RecommendationStrength = "passive";
  if (EXPLICIT_RECOMMENDATION_SIGNALS.some((s) => context.includes(s))) {
    recommendation_strength = "explicit";
  } else if (sentiment === "negative") {
    recommendation_strength = "none";
  }

  // Position type
  let position_type: PositionType = "secondary";
  if (PRIMARY_POSITION_SIGNALS.some((s) => context.includes(s))) {
    position_type = "primary";
  } else if (REFERENCE_ONLY_SIGNALS.some((s) => context.includes(s))) {
    position_type = "reference";
  }

  return { brand, sentiment, recommendation_strength, position_type, context_snippet: snippet };
}

/**
 * Summarize enriched mentions across multiple responses.
 */
export function summarizeMentionQuality(mentions: EnrichedMention[]): {
  explicit_count: number;
  passive_count: number;
  negative_count: number;
  primary_count: number;
  secondary_count: number;
  reference_count: number;
  quality_score: number;  // 0–100: higher = stronger recommendation signal
} {
  const explicit_count = mentions.filter((m) => m.recommendation_strength === "explicit").length;
  const passive_count = mentions.filter((m) => m.recommendation_strength === "passive").length;
  const negative_count = mentions.filter((m) => m.sentiment === "negative").length;
  const primary_count = mentions.filter((m) => m.position_type === "primary").length;
  const secondary_count = mentions.filter((m) => m.position_type === "secondary").length;
  const reference_count = mentions.filter((m) => m.position_type === "reference").length;

  const total = mentions.length;
  if (total === 0) return { explicit_count: 0, passive_count: 0, negative_count: 0, primary_count: 0, secondary_count: 0, reference_count: 0, quality_score: 0 };

  // Quality score: explicit primary = 100 pts, explicit secondary = 70, passive primary = 50, passive secondary = 30, reference = 10, negative = 0
  const raw = mentions.reduce((acc, m) => {
    if (m.sentiment === "negative") return acc;
    if (m.recommendation_strength === "explicit" && m.position_type === "primary") return acc + 100;
    if (m.recommendation_strength === "explicit" && m.position_type === "secondary") return acc + 70;
    if (m.recommendation_strength === "passive" && m.position_type === "primary") return acc + 50;
    if (m.recommendation_strength === "passive" && m.position_type === "secondary") return acc + 30;
    if (m.position_type === "reference") return acc + 10;
    return acc + 20;
  }, 0);

  const quality_score = Math.round(raw / (total * 100) * 100);

  return { explicit_count, passive_count, negative_count, primary_count, secondary_count, reference_count, quality_score };
}
