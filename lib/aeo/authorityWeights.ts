/**
 * Domain authority weights for AI Trust Index™ calculation.
 * Sourced from the intelligence layer described in planning docs.
 * Higher weight = AI engines trust this domain more → citation here is worth more.
 */
export const AUTHORITY_WEIGHTS: Record<string, number> = {
  // Encyclopedic / authoritative reference
  "wikipedia.org": 2.5,
  "wikidata.org": 2.2,
  "britannica.com": 2.0,

  // Tier-1 journalism
  "nytimes.com": 1.8,
  "theguardian.com": 1.8,
  "bloomberg.com": 1.8,
  "reuters.com": 1.8,
  "wsj.com": 1.7,
  "bbc.com": 1.7,
  "bbc.co.uk": 1.7,
  "forbes.com": 1.6,
  "techcrunch.com": 1.6,
  "wired.com": 1.6,
  "arstechnica.com": 1.5,
  "theverge.com": 1.5,
  "venturebeat.com": 1.4,
  "businessinsider.com": 1.4,
  "fortune.com": 1.4,

  // Official / government / academic
  "gov": 2.0,        // TLD prefix match
  "edu": 2.0,
  "ac.uk": 1.8,
  "nih.gov": 2.2,
  "ieee.org": 1.9,
  "acm.org": 1.9,

  // High-value product review / comparison
  "g2.com": 1.5,
  "capterra.com": 1.4,
  "producthunt.com": 1.3,
  "trustpilot.com": 1.2,

  // Community / forum (high reach, lower editorial quality)
  "reddit.com": 0.4,
  "quora.com": 0.5,
  "stackoverflow.com": 0.9,
  "news.ycombinator.com": 1.1,

  // Social (low signal for AI citation)
  "twitter.com": 0.3,
  "x.com": 0.3,
  "linkedin.com": 0.4,
  "facebook.com": 0.2,
  "instagram.com": 0.1,
  "tiktok.com": 0.1,

  // Generic / unknown
  "__default__": 1.0,
};

/**
 * Returns the authority weight for a domain.
 * Handles TLD-based matching (e.g. *.gov, *.edu).
 */
export function getDomainWeight(domain: string): number {
  const d = domain.toLowerCase().replace(/^www\./, "");

  if (AUTHORITY_WEIGHTS[d]) return AUTHORITY_WEIGHTS[d];

  // TLD prefix match
  for (const tld of ["gov", "edu", "ac.uk"]) {
    if (d.endsWith("." + tld) || d.endsWith(tld)) {
      return AUTHORITY_WEIGHTS[tld] ?? 1.0;
    }
  }

  return AUTHORITY_WEIGHTS["__default__"];
}

/**
 * AI Trust Index™ — composite score from 0-100.
 * Combines: average position weight × domain authority weight × sentiment multiplier.
 *
 * @param citations  List of { domain, position (1-based rank in response), sentiment }
 * @param totalPrompts  How many prompts were run (used for share calculation)
 */
export function computeAiTrustIndex(
  citations: { domain: string; position: number; sentiment: "positive" | "neutral" | "negative" }[],
  totalPrompts: number
): number {
  if (citations.length === 0 || totalPrompts === 0) return 0;

  const POSITION_WEIGHTS: Record<number, number> = {
    1: 1.0, 2: 0.9, 3: 0.8, 4: 0.7, 5: 0.6,
    6: 0.5, 7: 0.4, 8: 0.3, 9: 0.2, 10: 0.1,
  };

  const SENTIMENT_MULTIPLIERS = { positive: 1.0, neutral: 0.7, negative: 0.2 };

  let raw = 0;
  for (const c of citations) {
    const posWeight = POSITION_WEIGHTS[Math.min(c.position, 10)] ?? 0.1;
    const authWeight = getDomainWeight(c.domain);
    const sentMult = SENTIMENT_MULTIPLIERS[c.sentiment] ?? 1.0;
    raw += posWeight * authWeight * sentMult;
  }

  // Normalize: max possible = all prompts cited at #1 on Wikipedia (position 1.0 × authority 2.5 × sentiment 1.0)
  const maxPossible = totalPrompts * 1.0 * 2.5 * 1.0;
  return Math.min(100, Math.round((raw / maxPossible) * 100));
}
