import { runEngine } from "@/lib/engines";
import type { PromptCluster, CitationShareResult, AiSurface } from "./types";

const TIMEOUT_MS = 30_000;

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

/**
 * Runs a single prompt cluster against one AI surface and returns citation share.
 */
export async function runClusterOnSurface(
  cluster: PromptCluster,
  surface: AiSurface,
  brand: string
): Promise<CitationShareResult> {
  const cited: string[] = [];
  const missing: string[] = [];
  const competitorMap: Record<string, number> = {};

  for (const prompt of cluster.prompts) {
    try {
      const result = await withTimeout(runEngine(surface, prompt), TIMEOUT_MS);
      const response = result.content;

      if (brandMentioned(response, brand)) {
        cited.push(prompt);
      } else {
        missing.push(prompt);
      }

      // Extract other brand-like entities from response for competitor tracking
      const lines = response.split(/\n/).filter((l) => l.trim().length > 0);
      for (const line of lines) {
        const match = line.match(/\b([A-Z][a-zA-Z0-9\s]{1,30}(?:AI|\.io|\.com|Pro|Hub|Suite)?)\b/g);
        if (match) {
          for (const m of match) {
            const name = m.trim();
            if (name.toLowerCase() === brand.toLowerCase()) continue;
            if (name.length < 3 || name.length > 30) continue;
            competitorMap[name] = (competitorMap[name] ?? 0) + 1;
          }
        }
      }
    } catch {
      missing.push(prompt);
    }
  }

  const total = cluster.prompts.length;
  const citationShare = total > 0 ? cited.length / total : 0;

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
    scanned_at: new Date().toISOString(),
  };
}

/**
 * Runs all clusters across all surfaces. Returns the full matrix.
 */
export async function runAeoScan(
  clusters: PromptCluster[],
  surfaces: AiSurface[],
  brand: string
): Promise<CitationShareResult[]> {
  const results: CitationShareResult[] = [];

  for (const cluster of clusters) {
    for (const surface of surfaces) {
      const result = await runClusterOnSurface(cluster, surface, brand);
      results.push(result);
    }
  }

  return results;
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
 * Overall AEO score: weighted average across clusters (decision > comparison > awareness).
 */
export function computeAeoScore(results: CitationShareResult[]): number {
  const weights: Record<string, number> = {
    awareness: 0.25,
    comparison: 0.35,
    decision: 0.40,
  };

  const clusterIds = [...new Set(results.map((r) => r.cluster_id))];
  let totalWeight = 0;
  let weightedSum = 0;

  for (const id of clusterIds) {
    const share = aggregateClusterShare(results, id);
    const weight = weights[id] ?? 0.33;
    weightedSum += share * weight;
    totalWeight += weight;
  }

  if (totalWeight === 0) return 0;
  return Math.round((weightedSum / totalWeight) * 100);
}
