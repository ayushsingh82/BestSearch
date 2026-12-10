import { extractEntities } from "@/lib/entityExtractor";

export type CitationDomain = {
  domain: string;
  citation_count: number;
  brands: string[];
};

export type BrandCitationProfile = {
  brand: string;
  domains: { domain: string; count: number }[];
};

export type CitationGapDomain = {
  domain: string;
  competitor_count: number;
  competitors: string[];
};

export type CitationIntelligence = {
  top_domains: CitationDomain[];
  brand_profiles: BrandCitationProfile[];
  gap_domains: CitationGapDomain[];
  has_citations: boolean;
};

function extractDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function normalizeBrand(name: string): string {
  return name.trim().toLowerCase();
}

export function aggregateCitations(
  responses: { engine: string; ai_response: string; citations: string[] }[],
  targetBrand?: string
): CitationIntelligence {
  // Only perplexity and chatgpt_search return real citation URLs today (see
  // lib/engines/index.ts) — other engines always report citations: [], so this
  // naturally excludes them without hardcoding engine names here.
  const citedResponses = responses.filter((r) => r.citations.length > 0);

  if (citedResponses.length === 0) {
    return { top_domains: [], brand_profiles: [], gap_domains: [], has_citations: false };
  }

  // domain -> { count, brands set }
  const domainMap = new Map<string, { count: number; brands: Set<string> }>();
  // brand -> domain -> count
  const brandDomainMap = new Map<string, Map<string, number>>();
  // for gap analysis: domain -> brands set (excluding target)
  const competitorDomainMap = new Map<string, Set<string>>();
  // domains where target appeared
  const targetDomains = new Set<string>();

  const normalizedTarget = targetBrand ? normalizeBrand(targetBrand) : null;

  for (const r of citedResponses) {
    const entities = extractEntities(r.ai_response);
    const brands = entities.map((e) => e.name.trim());
    const domains = r.citations.map(extractDomain).filter(Boolean);

    const targetInResponse = normalizedTarget
      ? brands.some((b) => normalizeBrand(b).includes(normalizedTarget) || normalizedTarget.includes(normalizeBrand(b)))
      : false;

    for (const domain of domains) {
      // global domain counts
      const entry = domainMap.get(domain) ?? { count: 0, brands: new Set() };
      entry.count += 1;
      brands.forEach((b) => entry.brands.add(b));
      domainMap.set(domain, entry);

      // per-brand domain attribution
      for (const brand of brands) {
        const bMap = brandDomainMap.get(brand) ?? new Map<string, number>();
        bMap.set(domain, (bMap.get(domain) ?? 0) + 1);
        brandDomainMap.set(brand, bMap);
      }

      // gap analysis: track competitor domains vs target domains
      if (normalizedTarget) {
        const competitorBrands = brands.filter(
          (b) => !normalizeBrand(b).includes(normalizedTarget) && !normalizedTarget.includes(normalizeBrand(b))
        );
        if (competitorBrands.length > 0) {
          const compSet = competitorDomainMap.get(domain) ?? new Set<string>();
          competitorBrands.forEach((b) => compSet.add(b));
          competitorDomainMap.set(domain, compSet);
        }
        if (targetInResponse) {
          targetDomains.add(domain);
        }
      }
    }
  }

  const top_domains: CitationDomain[] = Array.from(domainMap.entries())
    .map(([domain, { count, brands }]) => ({
      domain,
      citation_count: count,
      brands: Array.from(brands).slice(0, 5),
    }))
    .sort((a, b) => b.citation_count - a.citation_count)
    .slice(0, 15);

  const brand_profiles: BrandCitationProfile[] = Array.from(brandDomainMap.entries())
    .map(([brand, dMap]) => ({
      brand,
      domains: Array.from(dMap.entries())
        .map(([domain, count]) => ({ domain, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 8),
    }))
    .sort((a, b) => b.domains.length - a.domains.length)
    .slice(0, 10);

  const gap_domains: CitationGapDomain[] = normalizedTarget
    ? Array.from(competitorDomainMap.entries())
        .filter(([domain]) => !targetDomains.has(domain))
        .map(([domain, competitors]) => ({
          domain,
          competitor_count: competitors.size,
          competitors: Array.from(competitors).slice(0, 5),
        }))
        .sort((a, b) => b.competitor_count - a.competitor_count)
        .slice(0, 10)
    : [];

  return { top_domains, brand_profiles, gap_domains, has_citations: true };
}
