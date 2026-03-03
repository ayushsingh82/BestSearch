import { generatePrompts } from "@/lib/prompts";
import { runEngine, type EngineName } from "@/lib/engines";
import { analyzeResponse } from "@/lib/analyze";

export type EngineResult = {
  mentions: number;
  mentionRate: number;
  avgRank: number;
  score: number;
};

export type ScanResponse = {
  brand: string;
  category: string;
  engines: Record<string, EngineResult>;
  combinedScore: number;
};

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { brand, category, engines } = body as {
      brand?: string;
      category?: string;
      engines?: string[];
    };

    if (!brand || !category || !Array.isArray(engines) || engines.length === 0) {
      return Response.json(
        { error: "Missing or invalid: brand, category, engines (non-empty array)" },
        { status: 400 }
      );
    }

    const prompts = generatePrompts(brand.trim(), category.trim());
    const results: Record<string, EngineResult> = {};

    for (const engine of engines as EngineName[]) {
      const promptResults = await Promise.all(
        prompts.map(async (prompt) => {
          const text = await runEngine(engine, prompt.text);
          return analyzeResponse(text, brand);
        })
      );

      let mentions = 0;
      let rankSum = 0;

      for (const { mentioned, rank } of promptResults) {
        if (mentioned && rank != null) {
          mentions++;
          rankSum += rank;
        }
      }

      const mentionRate = mentions / prompts.length;
      const avgRank = mentions > 0 ? rankSum / mentions : 0;
      const score =
        mentions > 0 ? mentionRate * (1 / avgRank) * 100 : 0;

      results[engine] = {
        mentions,
        mentionRate: Number((mentionRate * 100).toFixed(2)),
        avgRank: Number(avgRank.toFixed(2)),
        score: Number(score.toFixed(2)),
      };
    }

    const combinedScore =
      Object.values(results).reduce((acc, r) => acc + r.score, 0) / engines.length;

    const response: ScanResponse = {
      brand,
      category,
      engines: results,
      combinedScore: Number(combinedScore.toFixed(2)),
    };

    return Response.json(response);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Scan failed";
    return Response.json({ error: message }, { status: 500 });
  }
}
