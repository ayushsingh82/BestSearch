/**
 * Industry-specific prompt cluster templates.
 * From planning docs: "5M+ prompt library — industry-specific queries, enterprise-grade visibility testing."
 *
 * Each industry has prompts tuned to how buyers in that category actually query AI engines.
 * The generic promptClusters.ts generates clusters for any brand/category;
 * this module provides specialized templates for known verticals.
 */

import type { PromptCluster } from "./types";

export type Industry =
  | "saas_b2b"
  | "saas_b2c"
  | "ecommerce"
  | "local_business"
  | "agency"
  | "fintech"
  | "healthtech"
  | "developer_tools"
  | "marketing_tools"
  | "ai_tools";

export const INDUSTRY_LABELS: Record<Industry, string> = {
  saas_b2b: "B2B SaaS",
  saas_b2c: "B2C SaaS",
  ecommerce: "E-commerce",
  local_business: "Local Business",
  agency: "Agency",
  fintech: "Fintech",
  healthtech: "Healthtech",
  developer_tools: "Developer Tools",
  marketing_tools: "Marketing Tools",
  ai_tools: "AI Tools",
};

function fill(template: string, brand: string, category: string): string {
  return template
    .replace(/\{brand\}/g, brand)
    .replace(/\{category\}/g, category);
}

const INDUSTRY_CLUSTER_TEMPLATES: Record<Industry, { id: string; label: string; funnel_stage: "awareness" | "comparison" | "decision"; prompts: string[] }[]> = {
  saas_b2b: [
    {
      id: "awareness",
      label: "B2B {category} discovery",
      funnel_stage: "awareness",
      prompts: [
        "best {category} software for teams",
        "top {category} platforms for enterprises",
        "leading {category} tools 2026",
        "{category} software recommendations",
        "what {category} tool should my company use",
      ],
    },
    {
      id: "comparison",
      label: "{brand} vs competitors",
      funnel_stage: "comparison",
      prompts: [
        "{brand} vs alternatives",
        "{brand} competitors comparison",
        "best alternatives to {brand}",
        "{brand} vs [competitor] for {category}",
        "is {brand} better than other {category} tools",
      ],
    },
    {
      id: "decision",
      label: "{brand} ROI & trust",
      funnel_stage: "decision",
      prompts: [
        "is {brand} worth the price",
        "{brand} ROI for B2B teams",
        "{brand} case studies and reviews",
        "{brand} security and compliance",
        "does {brand} integrate with Salesforce HubSpot Slack",
      ],
    },
  ],
  saas_b2c: [
    {
      id: "awareness",
      label: "Best {category} apps",
      funnel_stage: "awareness",
      prompts: [
        "best {category} app 2026",
        "top {category} tools for individuals",
        "free {category} software",
        "easiest {category} tool to use",
        "{category} app recommendations",
      ],
    },
    {
      id: "comparison",
      label: "{brand} vs alternatives",
      funnel_stage: "comparison",
      prompts: [
        "{brand} alternatives",
        "free alternatives to {brand}",
        "{brand} vs [competitor]",
        "apps similar to {brand}",
        "{brand} free plan vs paid",
      ],
    },
    {
      id: "decision",
      label: "{brand} review",
      funnel_stage: "decision",
      prompts: [
        "{brand} honest review",
        "is {brand} free",
        "{brand} pricing worth it",
        "{brand} pros and cons",
        "{brand} vs premium alternatives",
      ],
    },
  ],
  ecommerce: [
    {
      id: "awareness",
      label: "Best {category} brands",
      funnel_stage: "awareness",
      prompts: [
        "best {category} brands 2026",
        "top {category} to buy",
        "recommended {category} products",
        "highest quality {category}",
        "most popular {category} online",
      ],
    },
    {
      id: "comparison",
      label: "{brand} product comparison",
      funnel_stage: "comparison",
      prompts: [
        "{brand} vs competitors {category}",
        "is {brand} better than [alternatives]",
        "{brand} quality vs price",
        "{brand} review vs other {category} brands",
        "why choose {brand} over alternatives",
      ],
    },
    {
      id: "decision",
      label: "{brand} purchase trust",
      funnel_stage: "decision",
      prompts: [
        "is {brand} legit",
        "{brand} customer reviews",
        "{brand} return policy and shipping",
        "{brand} discount code 2026",
        "should I buy from {brand}",
      ],
    },
  ],
  local_business: [
    {
      id: "awareness",
      label: "Best {category} near me",
      funnel_stage: "awareness",
      prompts: [
        "best {category} near me",
        "top {category} in [city]",
        "highly rated {category} nearby",
        "recommended {category} open now",
        "where to find good {category}",
      ],
    },
    {
      id: "comparison",
      label: "{brand} vs local alternatives",
      funnel_stage: "comparison",
      prompts: [
        "{brand} vs other {category} nearby",
        "is {brand} better than [local competitor]",
        "{brand} reviews vs alternatives",
        "which {category} is best {brand} or others",
        "{brand} compared to nearby {category}",
      ],
    },
    {
      id: "decision",
      label: "{brand} visit intent",
      funnel_stage: "decision",
      prompts: [
        "is {brand} worth visiting",
        "{brand} opening hours and location",
        "{brand} price range",
        "{brand} reservation tips",
        "recent reviews for {brand}",
      ],
    },
  ],
  agency: [
    {
      id: "awareness",
      label: "Best {category} agencies",
      funnel_stage: "awareness",
      prompts: [
        "best {category} agencies 2026",
        "top {category} agencies for startups",
        "recommended {category} agency",
        "which {category} agency should I hire",
        "leading {category} agencies",
      ],
    },
    {
      id: "comparison",
      label: "{brand} agency capabilities",
      funnel_stage: "comparison",
      prompts: [
        "{brand} vs other {category} agencies",
        "{brand} agency specialties",
        "{brand} portfolio and case studies",
        "is {brand} good for [industry] {category}",
        "{brand} pricing vs competitors",
      ],
    },
    {
      id: "decision",
      label: "{brand} client trust",
      funnel_stage: "decision",
      prompts: [
        "{brand} client reviews",
        "is {brand} agency worth hiring",
        "{brand} results and ROI",
        "{brand} onboarding process",
        "what clients say about {brand}",
      ],
    },
  ],
  fintech: [
    {
      id: "awareness",
      label: "Best {category} platforms",
      funnel_stage: "awareness",
      prompts: [
        "best {category} platform 2026",
        "top fintech {category} tools",
        "safest {category} service",
        "recommended {category} for businesses",
        "leading {category} companies",
      ],
    },
    {
      id: "comparison",
      label: "{brand} vs alternatives",
      funnel_stage: "comparison",
      prompts: [
        "{brand} vs competitors for {category}",
        "{brand} fees vs alternatives",
        "is {brand} better than [Stripe/Revolut/Wise]",
        "{brand} limits and features vs others",
        "why use {brand} instead of alternatives",
      ],
    },
    {
      id: "decision",
      label: "{brand} trust & safety",
      funnel_stage: "decision",
      prompts: [
        "is {brand} safe and regulated",
        "{brand} FDIC insured / FCA regulated",
        "{brand} hidden fees",
        "{brand} customer support quality",
        "{brand} for [personal/business] use",
      ],
    },
  ],
  healthtech: [
    {
      id: "awareness",
      label: "Best {category} tools",
      funnel_stage: "awareness",
      prompts: [
        "best {category} software for clinics",
        "top health {category} platforms",
        "recommended {category} for healthcare",
        "HIPAA compliant {category} tools",
        "leading {category} in healthcare",
      ],
    },
    {
      id: "comparison",
      label: "{brand} vs competitors",
      funnel_stage: "comparison",
      prompts: [
        "{brand} vs other {category} health tools",
        "{brand} EHR integration capabilities",
        "is {brand} HIPAA compliant",
        "{brand} vs Epic Salesforce Health Cloud",
        "{brand} for small vs large practices",
      ],
    },
    {
      id: "decision",
      label: "{brand} clinical trust",
      funnel_stage: "decision",
      prompts: [
        "is {brand} FDA cleared or CE marked",
        "{brand} clinical evidence and studies",
        "{brand} implementation timeline",
        "{brand} pricing for clinics",
        "what doctors say about {brand}",
      ],
    },
  ],
  developer_tools: [
    {
      id: "awareness",
      label: "Best {category} for developers",
      funnel_stage: "awareness",
      prompts: [
        "best {category} for developers 2026",
        "top {category} open source",
        "most popular {category} library framework",
        "recommended {category} for production",
        "{category} developer tools comparison",
      ],
    },
    {
      id: "comparison",
      label: "{brand} vs alternatives",
      funnel_stage: "comparison",
      prompts: [
        "{brand} vs [alternative] performance",
        "{brand} pros and cons for developers",
        "why use {brand} instead of building custom",
        "{brand} GitHub stars and community",
        "{brand} documentation quality vs competitors",
      ],
    },
    {
      id: "decision",
      label: "{brand} production readiness",
      funnel_stage: "decision",
      prompts: [
        "is {brand} production ready",
        "{brand} SLA and uptime",
        "{brand} pricing for scale",
        "{brand} SDK and API quality",
        "companies using {brand} in production",
      ],
    },
  ],
  marketing_tools: [
    {
      id: "awareness",
      label: "Best {category} marketing tools",
      funnel_stage: "awareness",
      prompts: [
        "best {category} marketing software 2026",
        "top {category} tools for marketers",
        "recommended {category} platform for growth",
        "most effective {category} tools",
        "{category} marketing tools comparison",
      ],
    },
    {
      id: "comparison",
      label: "{brand} vs marketing alternatives",
      funnel_stage: "comparison",
      prompts: [
        "{brand} vs HubSpot Marketo competitors",
        "{brand} features vs price",
        "{brand} for small business vs enterprise",
        "is {brand} better than [alternative] for {category}",
        "{brand} ROI vs alternatives",
      ],
    },
    {
      id: "decision",
      label: "{brand} marketing ROI",
      funnel_stage: "decision",
      prompts: [
        "{brand} marketing results and case studies",
        "{brand} pricing and plans",
        "{brand} customer support and onboarding",
        "is {brand} worth it for {category}",
        "{brand} integrations with existing stack",
      ],
    },
  ],
  ai_tools: [
    {
      id: "awareness",
      label: "Best AI {category} tools",
      funnel_stage: "awareness",
      prompts: [
        "best AI {category} tools 2026",
        "top AI-powered {category} platforms",
        "most accurate AI {category}",
        "recommended AI tools for {category}",
        "AI {category} tools compared",
      ],
    },
    {
      id: "comparison",
      label: "{brand} vs AI alternatives",
      funnel_stage: "comparison",
      prompts: [
        "{brand} vs GPT-4 Claude Gemini for {category}",
        "{brand} accuracy vs alternatives",
        "{brand} pricing vs other AI {category} tools",
        "is {brand} better than OpenAI for {category}",
        "{brand} limitations vs alternatives",
      ],
    },
    {
      id: "decision",
      label: "{brand} AI quality & trust",
      funnel_stage: "decision",
      prompts: [
        "is {brand} AI reliable for production",
        "{brand} hallucination rate and accuracy",
        "{brand} data privacy and security",
        "{brand} enterprise AI pricing",
        "companies using {brand} AI successfully",
      ],
    },
  ],
};

/**
 * Returns industry-specific prompt clusters for a brand and category.
 * Falls back to generic clusters if no industry is provided.
 */
export function buildIndustryPromptClusters(
  brand: string,
  category: string,
  industry: Industry
): PromptCluster[] {
  const templates = INDUSTRY_CLUSTER_TEMPLATES[industry];
  if (!templates) return [];

  return templates.map((t) => ({
    id: t.id,
    label: fill(t.label, brand, category),
    funnel_stage: t.funnel_stage,
    prompts: t.prompts.map((p) => fill(p, brand, category)),
  }));
}

/**
 * Detects the most likely industry from a category string.
 * Simple keyword matching — not ML.
 */
export function detectIndustry(category: string): Industry {
  const c = category.toLowerCase();

  if (/\b(saas|software|platform|app|tool|crm|erp|b2b|enterprise)\b/.test(c)) return "saas_b2b";
  if (/\b(ecommerce|e-commerce|shop|store|retail|fashion|product|brand)\b/.test(c)) return "ecommerce";
  if (/\b(restaurant|cafe|salon|clinic|gym|hotel|local|near me)\b/.test(c)) return "local_business";
  if (/\b(agency|marketing agency|seo agency|design agency|consulting)\b/.test(c)) return "agency";
  if (/\b(fintech|payment|banking|finance|lending|crypto|wallet)\b/.test(c)) return "fintech";
  if (/\b(health|medical|clinical|healthcare|wellness|pharma)\b/.test(c)) return "healthtech";
  if (/\b(developer|sdk|api|library|framework|devops|engineering)\b/.test(c)) return "developer_tools";
  if (/\b(marketing|seo|content|email|social media|analytics|growth)\b/.test(c)) return "marketing_tools";
  if (/\b(ai|llm|gpt|claude|gemini|artificial intelligence|machine learning)\b/.test(c)) return "ai_tools";

  return "saas_b2b"; // default
}
