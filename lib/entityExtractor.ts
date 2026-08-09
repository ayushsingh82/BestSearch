import { parseRanking } from "@/lib/parseRanking";
import {
  detectMentionSentiment,
  extractMentionSnippet,
  type MentionSentiment,
} from "@/lib/sentimentParser";

export type ExtractedEntity = {
  name: string;
  rank: number;
  sentiment: MentionSentiment;
  context_snippet: string;
};

function classify(name: string, responseText: string): Pick<ExtractedEntity, "sentiment" | "context_snippet"> {
  return {
    sentiment: detectMentionSentiment(name, responseText),
    context_snippet: extractMentionSnippet(name, responseText),
  };
}

/**
 * Extract businesses/entities from AI response (JSON or text patterns).
 */
export function extractEntities(responseText: string): ExtractedEntity[] {
  if (!responseText || typeof responseText !== "string") return [];

  const jsonEntities = parseRanking(responseText);
  if (jsonEntities.length > 0) {
    return jsonEntities.map((e) => ({
      name: e.name.trim(),
      rank: e.rank,
      ...classify(e.name.trim(), responseText),
    }));
  }

  const text = responseText.trim();
  const out: ExtractedEntity[] = [];
  const seen = new Set<string>();

  // Numbered: "1. Name", "1) Name"
  const numbered = text.matchAll(
    /(?:^|\n)\s*(\d+)[.)]\s*([^\n–—-]+?)(?=\s*\n|$|–|---)/gm
  );
  for (const m of numbered) {
    const rank = parseInt(m[1], 10);
    const name = m[2].replace(/\s*[–—-].*$/, "").trim();
    if (name && !seen.has(name.toLowerCase())) {
      seen.add(name.toLowerCase());
      out.push({ name, rank, ...classify(name, responseText) });
    }
  }

  if (out.length > 0) return out;

  // Bullet: "- Name", "• Name"
  const bullet = text.matchAll(/(?:^|\n)\s*[-•*]\s*([^\n]+)/gm);
  let r = 1;
  for (const m of bullet) {
    const name = m[1].replace(/\s*[–—-].*$/, "").trim();
    if (name && name.length > 1 && !seen.has(name.toLowerCase())) {
      seen.add(name.toLowerCase());
      out.push({ name, rank: r++, ...classify(name, responseText) });
    }
  }

  return out;
}
