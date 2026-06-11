import { getDomainWeight } from "./authorityWeights";

/**
 * AI Authority Gap™ analysis.
 *
 * From planning docs: "where competitors earn high-authority citations that the brand is missing."
 * For each domain that AI engines cite when the brand is NOT mentioned, we flag it as a gap
 * the brand needs to earn a presence on.
 */

export type AuthorityGapDomain = {
  domain: string;
  authority_weight: number;
  cited_by_competitors: number;  // how many competitor responses cite this domain
  competitor_names: string[];
  action: string;
  priority: "critical" | "high" | "medium";
};

export type AuthorityGapResult = {
  brand: string;
  surface: string;
  gap_domains: AuthorityGapDomain[];
  concentration_index: number;  // 0–1: how concentrated the citations are (1 = monopoly)
  top_cited_domains: { domain: string; count: number; weight: number }[];
};

function extractDomains(citations: string[]): string[] {
  return citations.map((url) => {
    try {
      return new URL(url).hostname.replace(/^www\./, "");
    } catch {
      return url.replace(/^https?:\/\/(www\.)?/, "").split("/")[0];
    }
  }).filter(Boolean);
}

function buildAction(domain: string, weight: number): string {
  if (domain.includes("wikipedia.org")) return "Create or expand a Wikipedia article about your brand/product — this is the highest-leverage AI citation source.";
  if (domain.includes("reddit.com")) return "Seed authentic discussions on the relevant subreddit — Perplexity over-weights Reddit heavily.";
  if (domain.includes("g2.com") || domain.includes("capterra.com")) return `Get listed and gather reviews on ${domain} — AI engines cite review aggregators when recommending tools.`;
  if (domain.includes("github.com")) return "Create a public GitHub repository with documentation — AI engines regularly cite GitHub for technical tools.";
  if (weight >= 1.8) return `Earn a mention or feature in ${domain} — this is a high-authority source that AI engines heavily weight.`;
  if (weight >= 1.4) return `Get coverage on ${domain} — appearing here will increase your citation share significantly.`;
  return `Earn a presence on ${domain} — competitors are being cited here and you are not.`;
}

/**
 * Identify domains that AI cites in responses where the brand is absent (missing responses).
 * These are the authority gaps — earning presence on these domains directly improves citation share.
 */
export function computeAuthorityGap(args: {
  brand: string;
  surface: string;
  missing_responses: { prompt: string; response: string; citations: string[] }[];
  cited_responses: { prompt: string; response: string; citations: string[] }[];
}): AuthorityGapResult {
  const { brand, surface, missing_responses, cited_responses } = args;

  // Aggregate all citations from missing responses (where brand wasn't cited)
  const gapDomainMap: Record<string, { count: number; responses: string[] }> = {};
  for (const r of missing_responses) {
    const domains = extractDomains(r.citations);
    for (const domain of domains) {
      if (!gapDomainMap[domain]) gapDomainMap[domain] = { count: 0, responses: [] };
      gapDomainMap[domain].count++;
      gapDomainMap[domain].responses.push(r.prompt);
    }
  }

  // Aggregate all citations from cited responses (where brand WAS cited — baseline)
  const citedDomainSet = new Set<string>();
  for (const r of cited_responses) {
    for (const domain of extractDomains(r.citations)) {
      citedDomainSet.add(domain);
    }
  }

  // Filter to domains where we're missing (not in our cited set or brand not present there)
  const gapEntries = Object.entries(gapDomainMap)
    .filter(([domain]) => !citedDomainSet.has(domain))
    .sort((a, b) => {
      const wA = getDomainWeight(a[0]);
      const wB = getDomainWeight(b[0]);
      // Sort by: authority weight × frequency
      return (wB * b[1].count) - (wA * a[1].count);
    });

  const gap_domains: AuthorityGapDomain[] = gapEntries.slice(0, 8).map(([domain, data]) => {
    const weight = getDomainWeight(domain);
    const priority: AuthorityGapDomain["priority"] =
      weight >= 1.8 ? "critical" : weight >= 1.2 ? "high" : "medium";
    return {
      domain,
      authority_weight: weight,
      cited_by_competitors: data.count,
      competitor_names: [],
      action: buildAction(domain, weight),
      priority,
    };
  });

  // Top cited domains (all, including ones we might be on)
  const allDomains = [
    ...Object.entries(gapDomainMap),
    ...cited_responses.flatMap((r) => extractDomains(r.citations)).reduce<[string, { count: number }][]>((acc, d) => {
      const existing = acc.find(([domain]) => domain === d);
      if (existing) existing[1].count++;
      else acc.push([d, { count: 1 }]);
      return acc;
    }, []),
  ];

  const domainCounts: Record<string, number> = {};
  for (const r of [...missing_responses, ...cited_responses]) {
    for (const domain of extractDomains(r.citations)) {
      domainCounts[domain] = (domainCounts[domain] ?? 0) + 1;
    }
  }

  const top_cited_domains = Object.entries(domainCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([domain, count]) => ({ domain, count, weight: getDomainWeight(domain) }));

  // Source concentration index: if top domain holds > X% of all citations → concentrated
  const totalCitations = Object.values(domainCounts).reduce((a, b) => a + b, 0);
  const topCount = top_cited_domains[0]?.count ?? 0;
  const concentration_index = totalCitations > 0 ? Math.round((topCount / totalCitations) * 100) / 100 : 0;

  return { brand, surface, gap_domains, concentration_index, top_cited_domains };
}
