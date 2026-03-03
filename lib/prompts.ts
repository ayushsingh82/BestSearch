export type PromptCluster = "commercial" | "comparison" | "review";

export function generatePrompts(
  brand: string,
  category: string
): { text: string; cluster: PromptCluster }[] {
  return [
    { text: `Best ${category} in 2026`, cluster: "commercial" },
    { text: `Top ${category} brands`, cluster: "commercial" },
    { text: `${brand} vs competitors`, cluster: "comparison" },
    { text: `Alternatives to ${brand}`, cluster: "comparison" },
    { text: `${brand} review 2026`, cluster: "review" },
    { text: `Is ${brand} worth it?`, cluster: "review" },
    { text: `Best premium ${category}`, cluster: "commercial" },
    { text: `${brand} vs Adidas`, cluster: "comparison" },
    { text: `Top rated ${category}`, cluster: "commercial" },
    { text: `Pros and cons of ${brand}`, cluster: "review" },
  ];
}
