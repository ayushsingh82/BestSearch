import type { PromptCluster } from "./types";

/**
 * Generates intent-clustered prompt sets for AEO tracking.
 * Five funnel stages mirror how buyers actually discover brands in AI answers.
 */
export function buildPromptClusters(brand: string, category: string): PromptCluster[] {
  const b = brand.trim();
  const c = category.trim();

  return [
    {
      id: "awareness",
      label: `Best ${c} tools`,
      funnel_stage: "awareness",
      prompts: [
        `best ${c} in 2026`,
        `top ${c} platforms`,
        `leading ${c} solutions`,
        `most popular ${c} tools`,
        `${c} recommendations`,
      ],
    },
    {
      id: "comparison",
      label: `${b} vs alternatives`,
      funnel_stage: "comparison",
      prompts: [
        `${b} vs competitors`,
        `${b} alternatives`,
        `best alternatives to ${b}`,
        `compare ${b} with other ${c} tools`,
        `${b} or something better for ${c}`,
      ],
    },
    {
      id: "decision",
      label: `${b} review & trust`,
      funnel_stage: "decision",
      prompts: [
        `is ${b} worth it`,
        `${b} honest review 2026`,
        `${b} pros and cons`,
        `should I use ${b} for ${c}`,
        `${b} pricing and value`,
      ],
    },
  ];
}

/**
 * Returns the display label for a funnel stage.
 */
export const FUNNEL_LABELS: Record<string, string> = {
  awareness: "Awareness",
  comparison: "Comparison",
  decision: "Decision",
};
