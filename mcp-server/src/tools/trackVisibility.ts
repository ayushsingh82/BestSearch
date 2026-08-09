import { z } from "zod";
import { bestSearchClient, BestSearchApiError } from "../client.js";

export const trackVisibilityInputSchema = {
  query: z
    .string()
    .min(1)
    .describe("The category/product query to scan, e.g. 'best CRM for startups' or 'coffee shops in NYC'."),
  engines: z
    .array(z.enum(["perplexity", "openai", "gemini", "claude", "chatgpt_search"]))
    .min(1)
    .default(["perplexity", "openai", "gemini"])
    .describe("Which AI engines to scan."),
  target_brand: z.string().optional().describe("Your brand name, to highlight its position in the results."),
  location: z.string().optional().describe("Optional city/region to bias local queries."),
  force_refresh: z
    .boolean()
    .optional()
    .describe("Bypass the 24h scan cache and force a fresh scan (uses quota either way)."),
};

type TrackVisibilityInput = {
  query: string;
  engines: string[];
  target_brand?: string;
  location?: string;
  force_refresh?: boolean;
};

export async function trackVisibility(input: TrackVisibilityInput) {
  try {
    const result = await bestSearchClient.runScan(input);
    const summary = {
      scan_id: result.scan_id ?? null,
      query: result.query,
      total_queries_run: result.total_queries_run,
      total_responses: result.total_responses,
      global_leaderboard: result.global_leaderboard,
      consensus_leaderboard: result.consensus_leaderboard,
      per_engine_leaderboards: result.engines,
      volatility: result.volatility ?? null,
    };
    return {
      content: [{ type: "text" as const, text: JSON.stringify(summary, null, 2) }],
    };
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
