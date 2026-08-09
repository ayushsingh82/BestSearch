import { z } from "zod";
import { bestSearchClient, BestSearchApiError, type GlobalLeaderboardEntry } from "../client.js";

export const auditBrandInputSchema = {
  query: z
    .string()
    .min(1)
    .describe("The category/product query to scan, e.g. 'best CRM for startups'."),
  brand: z.string().min(1).describe("The brand to audit — its AI visibility, sentiment, and gap to the leader."),
  engines: z
    .array(z.enum(["perplexity", "openai", "gemini", "claude", "chatgpt_search"]))
    .min(1)
    .default(["perplexity", "openai", "gemini"])
    .describe("Which AI engines to scan."),
  location: z.string().optional().describe("Optional city/region to bias local queries."),
};

type AuditBrandInput = { query: string; brand: string; engines: string[]; location?: string };

function normalize(name: string): string {
  return name
    .toLowerCase()
    .replace(/^the\s+/, "")
    .replace(/[^\w\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function findEntry(leaderboard: GlobalLeaderboardEntry[], brand: string): GlobalLeaderboardEntry | null {
  const target = normalize(brand);
  return (
    leaderboard.find((e) => normalize(e.name) === target) ??
    leaderboard.find((e) => normalize(e.name).includes(target) || target.includes(normalize(e.name))) ??
    null
  );
}

export async function auditBrand(input: AuditBrandInput) {
  try {
    const result = await bestSearchClient.runScan({
      query: input.query,
      engines: input.engines,
      target_brand: input.brand,
      location: input.location,
    });

    const leaderboard = result.global_leaderboard;
    const entry = findEntry(leaderboard, input.brand);
    const rank = entry ? leaderboard.findIndex((e) => e === entry) + 1 : null;
    const leader = leaderboard[0] ?? null;

    const audit = {
      scan_id: result.scan_id ?? null,
      query: result.query,
      brand: input.brand,
      appears: Boolean(entry),
      global_rank: rank,
      score: entry?.score ?? 0,
      total_mentions: entry?.mentions ?? 0,
      negative_mentions: entry?.negative_mentions ?? 0,
      neutral_mentions: entry?.neutral_mentions ?? 0,
      engines_present: entry?.engines ?? 0,
      engines_scanned: input.engines.length,
      leader: leader ? { name: leader.name, score: leader.score } : null,
      gap_to_leader: entry && leader ? Number((leader.score - entry.score).toFixed(2)) : leader ? leader.score : null,
      diagnosis: !entry
        ? `"${input.brand}" did not appear in any engine response for this query — not on the board at all.`
        : entry.negative_mentions > 0
          ? `"${input.brand}" appears but was mentioned negatively ${entry.negative_mentions}x (excluded from score).`
          : rank === 1
            ? `"${input.brand}" is the consensus leader for this query.`
            : `"${input.brand}" ranks #${rank}, ${leader ? (leader.score - entry.score).toFixed(1) : "?"} points behind the leader ("${leader?.name}").`,
      full_global_leaderboard: leaderboard,
    };

    return { content: [{ type: "text" as const, text: JSON.stringify(audit, null, 2) }] };
  } catch (err) {
    if (err instanceof BestSearchApiError) {
      return {
        content: [{ type: "text" as const, text: JSON.stringify(err.toToolResult(), null, 2) }],
        isError: true,
      };
    }
    throw err;
  }
}
