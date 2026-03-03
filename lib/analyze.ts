export function analyzeResponse(text: string, brand: string): { mentioned: boolean; rank: number | null } {
  const lowerText = text.toLowerCase();
  const lowerBrand = brand.toLowerCase();

  const mentioned = lowerText.includes(lowerBrand);

  let rank: number | null = null;

  if (mentioned) {
    const lines = text.split("\n");
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].toLowerCase().includes(lowerBrand)) {
        rank = i + 1;
        break;
      }
    }
    if (rank === null) rank = 1;
  }

  return { mentioned, rank };
}
