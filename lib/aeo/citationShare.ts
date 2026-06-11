import { runEngine } from "@/lib/engines";
import { enrichMention, summarizeMentionQuality } from "./mentionEnrichment";
import { computeAiTrustIndex, getDomainWeight } from "./authorityWeights";
import { computeAuthorityGap } from "./authorityGap";
import type {
  PromptCluster,
  CitationShareResult,
  AiSurface,
  AeoSurfaceResult,
  MentionSentimentDetail,
} from "./types";

const TIMEOUT_MS = 30_000;

/**
 * Map AiSurface ids to the engine ids used in lib/engines/index.ts.
 * chatgpt → openai, ai_overviews and copilot fall back to openai as approximation.
 */
const SURFACE_TO_ENGINE: Record<AiSurface, string> = {
  perplexity: "perplexity",
  chatgpt: "openai",
  gemini: "gemini",
  claude: "claude",
  ai_overviews: "gemini",  // closest available approximation
  copilot: "openai",       // Bing-backed, openai approximation
};

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    p,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error("timeout")), ms)
    ),
  ]);
}

function brandMentioned(response: string, brand: string): boolean {
  return response.toLowerCase().includes(brand.toLowerCase());
}

function extractDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url.replace(/^https?:\/\/(www\.)?/, "").split("/")[0];
  }
}

/**
 * Runs a single prompt cluster against one AI surface and returns enriched citation share.
 */
export async function runClusterOnSurface(
  cluster: PromptCluster,
  surface: AiSurface,
  brand: string
): Promise<CitationShareResult> {
  const engineId = SURFACE_TO_ENGINE[surface] ?? "openai";
  const cited: string[] = [];
  const missing: string[] = [];
  const mentionDetails: MentionSentimentDetail[] = [];
  const citationDomains: { domain: string; position: number }[] = [];

  // For authority gap tracking
  const missingResponses: { prompt: string; response: string; citations: string[] }[] = [];
  const citedResponses: { prompt: string; response: string; citations: string[] }[] = [];

  const competitorMap: Record<string, number> = {};

  for (const prompt of cluster.prompts) {
    try {
      const result = await withTimeout(runEngine(engineId, prompt), TIMEOUT_MS);
      const response = result.content;
      const citations = result.citations ?? [];

      if (brandMentioned(response, brand)) {
        cited.push(prompt);
        citedResponses.push({ prompt, response, citations });

        const enriched = enrichMention(brand, response);
        const domains = citations.map(extractDomain).filter(Boolean);
        const firstDomain = domains[0] ?? "__default__";
        const domainWeight = getDomainWeight(firstDomain);

        const trustContribution = (() => {
          const SENT_MULT = { positive: 1.0, neutral: 0.7, negative: 0.2 };
          const REC_MULT = { explicit: 1.0, passive: 0.7, none: 0.1 };
          const POS_MULT = { primary: 1.0, secondary: 0.7, reference: 0.3 };
          return domainWeight
            * SENT_MULT[enriched.sentiment]
            * REC_MULT[enriched.recommendation_strength]
            * POS_MULT[enriched.position_type];
        })();

        mentionDetails.push({
          prompt,
          sentiment: enriched.sentiment,
          recommendation_strength: enriched.recommendation_strength,
          position_type: enriched.position_type,
          context_snippet: enriched.context_snippet,
          ai_trust_contribution: Math.round(trustContribution * 100) / 100,
        });

        // Collect citation domains for trust index
        citations.forEach((_, i) => {
          const domain = extractDomain(citations[i]);
          citationDomains.push({ domain, position: i + 1 });
        });
      } else {
        missing.push(prompt);
        missingResponses.push({ prompt, response, citations });
      }

      // Extract competitor brands from response (capitalized multi-word entities)
      const lines = response.split(/\n/).filter((l) => l.trim().length > 0);
      for (const line of lines) {
        const matches = line.match(/\b([A-Z][a-zA-Z0-9]{2,20}(?:\s[A-Z][a-zA-Z0-9]{2,15})?)\b/g) ?? [];
        for (const m of matches) {
          const name = m.trim();
          if (name.toLowerCase() === brand.toLowerCase()) continue;
          if (name.length < 3) continue;
          // Skip common words that get false-positive capitalized
          if (/^(The|And|But|For|With|This|That|These|Those|When|Where|How|Best|Top|Get|Use|See|All|New|Our|Your|More|Most|Some|Many|Few)$/.test(name)) continue;
          competitorMap[name] = (competitorMap[name] ?? 0) + 1;
        }
      }
    } catch {
      missing.push(prompt);
      missingResponses.push({ prompt, response: "", citations: [] });
    }
  }

  const total = cluster.prompts.length;
  const citationShare = total > 0 ? cited.length / total : 0;

  // AI Trust Index™ from citation domains + sentiment
  const trustCitations = citationDomains.map((c, i) => ({
    domain: c.domain,
    position: c.position,
    sentiment: mentionDetails[Math.floor(i / Math.max(citationDomains.length, 1))]?.sentiment ?? "positive",
  }));
  const aiTrustIndex = computeAiTrustIndex(trustCitations, total);

  const competitorLeaders = Object.entries(competitorMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([b, count]) => ({ brand: b, share: Math.round((count / total) * 100) / 100 }));

  return {
    cluster_id: cluster.id,
    surface,
    citation_share: Math.round(citationShare * 100) / 100,
    prompts_cited: cited,
    prompts_missing: missing,
    competitor_leaders: competitorLeaders,
    mention_details: mentionDetails,
    ai_trust_index: aiTrustIndex,
    scanned_at: new Date().toISOString(),
  };
}

/**
 * Runs all clusters across all surfaces. Returns per-surface aggregated results.
 */
export async function runAeoScan(
  clusters: PromptCluster[],
  surfaces: AiSurface[],
  brand: string
): Promise<AeoSurfaceResult[]> {
  const surfaceResults: AeoSurfaceResult[] = [];

  for (const surface of surfaces) {
    const clusterResults: CitationShareResult[] = [];

    for (const cluster of clusters) {
      const result = await runClusterOnSurface(cluster, surface, brand);
      clusterResults.push(result);
    }

    // Aggregate mention details across all clusters for this surface
    const allMentions = clusterResults.flatMap((r) =>
      r.mention_details.map((d) => ({
        brand,
        sentiment: d.sentiment,
        recommendation_strength: d.recommendation_strength,
        position_type: d.position_type,
        context_snippet: d.context_snippet,
      }))
    );

    const mentionQuality = summarizeMentionQuality(allMentions);

    // Overall citation share for this surface
    const totalPrompts = clusterResults.reduce(
      (s, r) => s + r.prompts_cited.length + r.prompts_missing.length, 0
    );
    const totalCited = clusterResults.reduce((s, r) => s + r.prompts_cited.length, 0);
    const overallShare = totalPrompts > 0 ? Math.round((totalCited / totalPrompts) * 100) : 0;

    // Average AI Trust Index across clusters
    const avgTrustIndex = clusterResults.length > 0
      ? Math.round(clusterResults.reduce((s, r) => s + r.ai_trust_index, 0) / clusterResults.length)
      : 0;

    // Authority gap — build from cluster raw data (approximation without full response storage)
    const missingResponsesApprox = clusterResults.flatMap((r) =>
      r.prompts_missing.map((p) => ({ prompt: p, response: "", citations: [] }))
    );
    const citedResponsesApprox = clusterResults.flatMap((r) =>
      r.prompts_cited.map((p) => ({ prompt: p, response: "", citations: [] }))
    );

    // Use competitor_leaders as proxy for authority gap if citations not available
    const competitorMap: Record<string, number> = {};
    for (const r of clusterResults) {
      for (const c of r.competitor_leaders) {
        competitorMap[c.brand] = (competitorMap[c.brand] ?? 0) + c.share;
      }
    }

    const authorityGapResult = computeAuthorityGap({
      brand,
      surface,
      missing_responses: missingResponsesApprox,
      cited_responses: citedResponsesApprox,
    });

    surfaceResults.push({
      surface,
      overall_citation_share: overallShare,
      ai_trust_index: avgTrustIndex,
      mention_quality: mentionQuality,
      cluster_results: clusterResults,
      authority_gaps: authorityGapResult.gap_domains,
      concentration_index: authorityGapResult.concentration_index,
      top_cited_domains: authorityGapResult.top_cited_domains,
    });
  }

  return surfaceResults;
}

/**
 * Aggregate citation share per cluster across all surfaces.
 */
export function aggregateClusterShare(
  results: CitationShareResult[],
  clusterId: string
): number {
  const forCluster = results.filter((r) => r.cluster_id === clusterId);
  if (forCluster.length === 0) return 0;
  const sum = forCluster.reduce((acc, r) => acc + r.citation_share, 0);
  return Math.round((sum / forCluster.length) * 100) / 100;
}

/**
 * Overall AEO score: weighted average across funnel stages.
 * Decision (bottom of funnel) weighted highest since it drives revenue.
 */
export function computeAeoScore(surfaceResults: AeoSurfaceResult[]): number {
  if (surfaceResults.length === 0) return 0;
  const avgShare = surfaceResults.reduce((s, r) => s + r.overall_citation_share, 0) / surfaceResults.length;
  return Math.round(avgShare);
}
