export type MentionSentiment = "positive" | "neutral" | "negative";

const NEGATIVE_MARKERS = [
  "avoid",
  "skip",
  "not recommended",
  "not worth",
  "mediocre",
  "disappointing",
  "terrible",
  "overrated",
  "overhyped",
  "beware",
  "stay away",
  "would not recommend",
  "wouldn't recommend",
  "subpar",
  "below average",
  "poor quality",
  "worst",
  "steer clear",
  "gone downhill",
  "going downhill",
  "declining quality",
  "do not visit",
  "don't visit",
  "don't go",
  "do not go",
  "bad choice",
  "not worth it",
  "overpriced and",
];

const NEUTRAL_MARKERS = [
  "also available",
  "another option",
  "you could consider",
  "some people use",
  "it depends",
  "not for everyone",
  "alternative to",
  "similar to",
  "such as",
  "including",
  "for example",
  "e.g.",
  "for instance",
  "among others",
  "one of many",
];

/**
 * Segments of the response that mention the entity — used for both
 * sentiment detection and context-snippet extraction, so the two stay consistent.
 */
function relevantSegments(entityName: string, fullResponseText: string): string[] {
  const nameLower = entityName.toLowerCase().trim();
  const segments = fullResponseText.split(/[\n.!?]+/);
  return segments.filter((s) => s.toLowerCase().includes(nameLower));
}

/**
 * Detect whether an entity is mentioned positively, neutrally, or negatively.
 * Scans every line/sentence containing the entity name for sentiment signal words.
 * Defaults to "positive" — being in a ranked list is an implicit positive signal.
 * Negative markers take priority over neutral ones (a caveat inside an otherwise
 * neutral aside is still a warning worth surfacing).
 */
export function detectMentionSentiment(
  entityName: string,
  fullResponseText: string
): MentionSentiment {
  if (!entityName || !fullResponseText) return "positive";

  const relevant = relevantSegments(entityName, fullResponseText);
  if (relevant.length === 0) return "positive";

  const context = relevant.join(" ").toLowerCase();
  if (NEGATIVE_MARKERS.some((marker) => context.includes(marker))) return "negative";
  if (NEUTRAL_MARKERS.some((marker) => context.includes(marker))) return "neutral";
  return "positive";
}

/**
 * Pull the snippet of surrounding text where the entity was mentioned, so the
 * dashboard can show *why* a mention was classified positive/neutral/negative
 * instead of just the label.
 */
export function extractMentionSnippet(entityName: string, fullResponseText: string): string {
  if (!entityName || !fullResponseText) return "";
  const idx = fullResponseText.toLowerCase().indexOf(entityName.toLowerCase());
  if (idx === -1) return "";
  const start = Math.max(0, idx - 80);
  const end = Math.min(fullResponseText.length, idx + entityName.length + 120);
  return fullResponseText.slice(start, end).replace(/\s+/g, " ").trim();
}
