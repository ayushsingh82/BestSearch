import { buildPromptClusters } from "@/lib/aeo/promptClusters";
import { runAeoScan, computeAeoScore, aggregateClusterShare } from "@/lib/aeo/citationShare";
import { getAeoRecommendations } from "@/lib/aeo/recommendations";
import type { AiSurface, CitationShareResult } from "@/lib/aeo/types";

export type AeoScanResponse = {
  brand: string;
  category: string;
  surfaces: AiSurface[];
  aeo_score: number;
  cluster_shares: { cluster_id: string; label: string; funnel_stage: string; share: number }[];
  results: CitationShareResult[];
  recommendations: {
    surface: AiSurface;
    share: number;
    recommendations: { action: string; why: string; effort: string; impact: string }[];
  }[];
  scanned_at: string;
};

const ALLOWED_SURFACES: AiSurface[] = ["perplexity", "chatgpt", "gemini", "claude"];

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { brand, category, surfaces } = body as {
      brand?: string;
      category?: string;
      surfaces?: string[];
    };

    if (!brand?.trim() || !category?.trim()) {
      return Response.json(
        { error: "brand and category are required" },
        { status: 400 }
      );
    }

    const requestedSurfaces = (Array.isArray(surfaces) && surfaces.length > 0
      ? surfaces.filter((s) => ALLOWED_SURFACES.includes(s as AiSurface))
      : ["perplexity"]) as AiSurface[];

    const clusters = buildPromptClusters(brand.trim(), category.trim());
    const results = await runAeoScan(clusters, requestedSurfaces, brand.trim());

    const aeoScore = computeAeoScore(results);

    const clusterShares = clusters.map((c) => ({
      cluster_id: c.id,
      label: c.label,
      funnel_stage: c.funnel_stage,
      share: Math.round(aggregateClusterShare(results, c.id) * 100),
    }));

    const recommendations = getAeoRecommendations(results, requestedSurfaces);

    const response: AeoScanResponse = {
      brand: brand.trim(),
      category: category.trim(),
      surfaces: requestedSurfaces,
      aeo_score: aeoScore,
      cluster_shares: clusterShares,
      results,
      recommendations,
      scanned_at: new Date().toISOString(),
    };

    return Response.json(response);
  } catch (err) {
    console.error("[AEO scan]", err);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
