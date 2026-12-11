import { requireUser } from "@/lib/auth";
import { consumeUsage } from "@/lib/usage";
import { buildPromptClusters } from "@/lib/aeo/promptClusters";
import { buildIndustryPromptClusters, detectIndustry } from "@/lib/aeo/industryPrompts";
import { runAeoScan, computeAeoScore } from "@/lib/aeo/citationShare";
import { getAeoRecommendations, CONTENT_OPTIMIZATION_RECS } from "@/lib/aeo/recommendations";
import type { AiSurface, AeoSurfaceResult } from "@/lib/aeo/types";

export type AeoScanResponse = {
  brand: string;
  category: string;
  industry: string;
  surfaces: AiSurface[];
  aeo_score: number;
  surface_results: AeoSurfaceResult[];
  recommendations: {
    surface: AiSurface;
    share: number;
    trust_index: number;
    recommendations: { action: string; why: string; effort: string; impact: string }[];
  }[];
  content_tactics: { action: string; why: string; effort: string; impact: string }[];
  scanned_at: string;
};

const ALLOWED_SURFACES: AiSurface[] = ["perplexity", "chatgpt", "gemini", "claude"];

export async function POST(req: Request) {
  const auth = await requireUser();
  if (auth instanceof Response) return auth;
  let refund: (() => Promise<void>) | undefined;

  try {
    const body = await req.json();
    const { brand, category, surfaces, use_industry_prompts } = body as {
      brand?: string;
      category?: string;
      surfaces?: string[];
      use_industry_prompts?: boolean;
    };

    if (!brand?.trim() || !category?.trim()) {
      return Response.json(
        { error: "brand and category are required" },
        { status: 400 }
      );
    }

    if (brand.length > 100 || category.length > 100) {
      return Response.json({ error: "brand and category are too long" }, { status: 400 });
    }

    const requestedSurfaces = (Array.isArray(surfaces) && surfaces.length > 0
      ? surfaces.filter((s) => ALLOWED_SURFACES.includes(s as AiSurface))
      : ["perplexity"]) as AiSurface[];

    const usage = await consumeUsage(auth.supabase, "scan");
    if (usage instanceof Response) return usage;
    refund = usage.refund;

    // Build prompt clusters — industry-specific if requested, generic otherwise
    const industry = detectIndustry(category.trim());
    const clusters = use_industry_prompts
      ? buildIndustryPromptClusters(brand.trim(), category.trim(), industry)
      : buildPromptClusters(brand.trim(), category.trim());

    const surfaceResults = await runAeoScan(clusters, requestedSurfaces, brand.trim());
    const aeoScore = computeAeoScore(surfaceResults);
    const recommendations = getAeoRecommendations(surfaceResults);

    const response: AeoScanResponse = {
      brand: brand.trim(),
      category: category.trim(),
      industry,
      surfaces: requestedSurfaces,
      aeo_score: aeoScore,
      surface_results: surfaceResults,
      recommendations,
      content_tactics: CONTENT_OPTIMIZATION_RECS.slice(0, 3),
      scanned_at: new Date().toISOString(),
    };

    return Response.json(response);
  } catch (err) {
    await refund?.();
    console.error("[AEO scan]", err);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
