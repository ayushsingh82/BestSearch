export type MentionSentiment = "positive" | "negative";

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

/**
 * Detect whether an entity is mentioned positively or negatively in the response.
 * Scans every line/sentence containing the entity name for negative signal words.
 * Defaults to "positive" — being in a ranked list is an implicit positive signal.
 */
export function detectMentionSentiment(
  entityName: string,
  fullResponseText: string
): MentionSentiment {
  if (!entityName || !fullResponseText) return "positive";

  const nameLower = entityName.toLowerCase().trim();
  // Split into segments (lines + sentence breaks)
  const segments = fullResponseText.split(/[\n.!?]+/);
  const relevant = segments.filter((s) => s.toLowerCase().includes(nameLower));

  if (relevant.length === 0) return "positive";

  const context = relevant.join(" ").toLowerCase();
  for (const marker of NEGATIVE_MARKERS) {
    if (context.includes(marker)) return "negative";
  }
  return "positive";
}
