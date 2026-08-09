#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { trackVisibility, trackVisibilityInputSchema } from "./tools/trackVisibility.js";
import { auditBrand, auditBrandInputSchema } from "./tools/auditBrand.js";
import { getRecommendations, getRecommendationsInputSchema } from "./tools/getRecommendations.js";

const server = new McpServer({
  name: "bestsearch",
  version: "0.1.0",
});

server.registerTool(
  "track_visibility",
  {
    title: "Track AI Visibility",
    description:
      "Scan a query across AI engines (Perplexity, ChatGPT, Gemini, Claude) and return the global + consensus leaderboards. This is BestSearch's core scan primitive.",
    inputSchema: trackVisibilityInputSchema,
  },
  async (args) => trackVisibility(args)
);

server.registerTool(
  "audit_brand",
  {
    title: "Audit Brand Visibility",
    description:
      "Run a visibility scan and summarize a specific brand's position: does it appear, its rank, sentiment breakdown (positive/neutral/negative mentions), and gap to the category leader.",
    inputSchema: auditBrandInputSchema,
  },
  async (args) => auditBrand(args)
);

server.registerTool(
  "get_recommendations",
  {
    title: "Get GEO Recommendations",
    description:
      "Given a scan_id from a prior track_visibility or audit_brand call, return engine-specific GEO recommendations (Wikidata, Reddit, Schema.org, etc.) to close the gap to the leader.",
    inputSchema: getRecommendationsInputSchema,
  },
  async (args) => getRecommendations(args)
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("BestSearch MCP server running on stdio");
}

main().catch((err) => {
  console.error("Fatal error starting BestSearch MCP server:", err);
  process.exit(1);
});
