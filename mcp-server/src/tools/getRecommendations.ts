import { z } from "zod";
import { bestSearchClient, BestSearchApiError } from "../client.js";

export const getRecommendationsInputSchema = {
  scan_id: z
    .string()
    .min(1)
    .describe("A scan_id returned by track_visibility or audit_brand. Recommendations are derived from that stored scan."),
  target: z
    .string()
    .optional()
    .describe("Brand to get outranking recommendations for. Omit for a general top-of-funnel playbook keyed off the consensus leader."),
};

type GetRecommendationsInput = { scan_id: string; target?: string };

export async function getRecommendations(input: GetRecommendationsInput) {
  try {
    const result = await bestSearchClient.getRecommendations(input.scan_id, input.target);
    return { content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }] };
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
