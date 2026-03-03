/**
 * Build a single prompt that forces the model to return only a ranked list as JSON.
 */
export function buildRankingPrompt(query: string): string {
  return `You are a ranking assistant. Return ONLY a valid JSON array of ranked results. No explanation, no markdown, no other text.

Format exactly:
[
  { "rank": 1, "name": "First option name" },
  { "rank": 2, "name": "Second option name" }
]

Include up to 8 results. Use "rank" (number) and "name" (string) only.

Query: ${query}`;
}
