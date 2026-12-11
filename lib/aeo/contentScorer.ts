import type { AeoContentScore } from "./types";
import { safeFetch } from "@/lib/safeFetch";

/**
 * Scores a URL for AEO (Answer Engine Optimization) readiness.
 * Fetches the page HTML and applies heuristic checks.
 */
export async function scorePageAeo(url: string): Promise<AeoContentScore> {
  const issues: string[] = [];
  let html = "";

  try {
    const res = await safeFetch(url, {
      headers: { "User-Agent": "BestSearch-AEO-Scorer/1.0" },
      signal: AbortSignal.timeout(15_000),
    });
    html = await res.text();
  } catch {
    return {
      url,
      overall_score: 0,
      has_direct_answer_lede: false,
      entity_density: 0,
      has_faq_schema: false,
      has_article_schema: false,
      has_original_data: false,
      last_updated_days_ago: null,
      issues: ["Page could not be fetched"],
    };
  }

  // Strip script/style tags for text analysis
  const text = html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const words = text.split(/\s+/);
  const first150Words = words.slice(0, 150).join(" ");

  // 1. Direct answer lede — first 150 words contain a sentence that ends with a clear statement
  const hasDirectAnswer =
    /(?:is|are|means|refers to|defined as|the (?:best|top|leading))\b/i.test(first150Words);
  if (!hasDirectAnswer) issues.push("No direct answer in opening paragraph — AI engines prefer pages that answer the query in the first 150 words");

  // 2. Entity density — capitalized proper nouns per 100 words (rough heuristic)
  const entities = (text.match(/\b[A-Z][a-zA-Z]{2,}\b/g) ?? []).length;
  const entityDensity = Math.round((entities / Math.max(words.length, 1)) * 100 * 10) / 10;
  if (entityDensity < 2) issues.push("Low entity density — add named entities (brands, people, places, products) to help AI engines identify your content as relevant");

  // 3. FAQ schema
  const hasFaqSchema = /"@type"\s*:\s*"FAQPage"/i.test(html);
  if (!hasFaqSchema) issues.push("No FAQPage schema — structured FAQ markup is one of the strongest AEO signals");

  // 4. Article / BlogPosting schema
  const hasArticleSchema = /"@type"\s*:\s*"(?:Article|BlogPosting|TechArticle)"/i.test(html);
  if (!hasArticleSchema) issues.push("No Article schema — add Article or BlogPosting JSON-LD so AI engines can identify the content type");

  // 5. Original data signals
  const hasOriginalData = /\b(\d+%|\d+ percent|study|survey|report|research|data shows|according to our)\b/i.test(text);
  if (!hasOriginalData) issues.push("No proprietary data signals — original stats, surveys, or research dramatically increase citation probability");

  // 6. Last updated date
  let lastUpdatedDaysAgo: number | null = null;
  const dateMatch = html.match(
    /"dateModified"\s*:\s*"(\d{4}-\d{2}-\d{2})"|<meta[^>]+(?:article:modified_time|last-modified)[^>]+content="([^"]+)"/i
  );
  if (dateMatch) {
    const dateStr = dateMatch[1] ?? dateMatch[2];
    const parsed = new Date(dateStr);
    if (!isNaN(parsed.getTime())) {
      lastUpdatedDaysAgo = Math.floor((Date.now() - parsed.getTime()) / 86_400_000);
      if (lastUpdatedDaysAgo > 180) {
        issues.push(`Content last updated ${lastUpdatedDaysAgo} days ago — AI engines favor recently updated pages`);
      }
    }
  } else {
    issues.push("No dateModified schema — add dateModified to help AI engines assess content freshness");
  }

  // Score calculation: each positive signal adds points
  let score = 0;
  if (hasDirectAnswer) score += 25;
  if (entityDensity >= 2) score += 15;
  if (hasFaqSchema) score += 25;
  if (hasArticleSchema) score += 15;
  if (hasOriginalData) score += 10;
  if (lastUpdatedDaysAgo !== null && lastUpdatedDaysAgo <= 90) score += 10;

  return {
    url,
    overall_score: score,
    has_direct_answer_lede: hasDirectAnswer,
    entity_density: entityDensity,
    has_faq_schema: hasFaqSchema,
    has_article_schema: hasArticleSchema,
    has_original_data: hasOriginalData,
    last_updated_days_ago: lastUpdatedDaysAgo,
    issues,
  };
}
