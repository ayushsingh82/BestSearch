export type RankItem = { rank: number; name: string };

/**
 * Parse AI response into ranking array. Handles raw JSON or JSON inside markdown code blocks.
 */
export function parseRanking(response: string): RankItem[] {
  if (!response || typeof response !== "string") return [];

  let str = response.trim();

  const codeBlock = str.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (codeBlock) str = codeBlock[1].trim();

  try {
    const parsed = JSON.parse(str);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is RankItem =>
          item != null &&
          typeof item === "object" &&
          typeof item.rank === "number" &&
          typeof item.name === "string"
      )
      .map((item) => ({ rank: item.rank, name: String(item.name).trim() }))
      .filter((item) => item.name.length > 0);
  } catch {
    return [];
  }
}
