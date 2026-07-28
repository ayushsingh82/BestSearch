export type BotCategory = "training" | "search_indexing" | "user_action" | "crawler";

export type BotInfo = {
  name: string;
  vendor: string;
  category: BotCategory;
};

// Ordered most-specific-first: some UAs (e.g. "ChatGPT-User") contain substrings
// of others, so longer/more specific patterns must be checked before generic ones.
const BOT_PATTERNS: { pattern: RegExp; info: BotInfo }[] = [
  // OpenAI
  { pattern: /GPTBot/i, info: { name: "GPTBot", vendor: "OpenAI", category: "training" } },
  { pattern: /OAI-SearchBot/i, info: { name: "OAI-SearchBot", vendor: "OpenAI", category: "search_indexing" } },
  { pattern: /ChatGPT-User/i, info: { name: "ChatGPT-User", vendor: "OpenAI", category: "user_action" } },

  // Anthropic
  { pattern: /ClaudeBot/i, info: { name: "ClaudeBot", vendor: "Anthropic", category: "training" } },
  { pattern: /Claude-SearchBot/i, info: { name: "Claude-SearchBot", vendor: "Anthropic", category: "search_indexing" } },
  { pattern: /Claude-User/i, info: { name: "Claude-User", vendor: "Anthropic", category: "user_action" } },

  // Perplexity
  { pattern: /PerplexityBot/i, info: { name: "PerplexityBot", vendor: "Perplexity", category: "search_indexing" } },
  { pattern: /Perplexity-User/i, info: { name: "Perplexity-User", vendor: "Perplexity", category: "user_action" } },

  // Google (AI + search)
  { pattern: /Google-Extended/i, info: { name: "Google-Extended", vendor: "Google", category: "training" } },
  { pattern: /Googlebot/i, info: { name: "Googlebot", vendor: "Google", category: "search_indexing" } },

  // Bing / Microsoft Copilot
  { pattern: /BingPreview/i, info: { name: "BingPreview", vendor: "Microsoft", category: "search_indexing" } },
  { pattern: /Bingbot/i, info: { name: "Bingbot", vendor: "Microsoft", category: "search_indexing" } },

  // Other search / crawl bots seen alongside AI traffic
  { pattern: /Bytespider/i, info: { name: "Bytespider", vendor: "ByteDance", category: "crawler" } },
  { pattern: /AhrefsBot/i, info: { name: "AhrefsBot", vendor: "Ahrefs", category: "crawler" } },
  { pattern: /SemrushBot/i, info: { name: "SemrushBot", vendor: "Semrush", category: "crawler" } },
  { pattern: /Baiduspider/i, info: { name: "Baiduspider", vendor: "Baidu", category: "search_indexing" } },
  { pattern: /YandexBot/i, info: { name: "YandexBot", vendor: "Yandex", category: "search_indexing" } },
  { pattern: /DuckDuckBot/i, info: { name: "DuckDuckBot", vendor: "DuckDuckGo", category: "search_indexing" } },
  { pattern: /facebookexternalhit/i, info: { name: "facebookexternalhit", vendor: "Meta", category: "crawler" } },
  { pattern: /Applebot/i, info: { name: "Applebot", vendor: "Apple", category: "search_indexing" } },

  // Generic catch-all for anything self-identifying as a bot/crawler/spider
  { pattern: /bot|crawler|spider|slurp/i, info: { name: "Generic Bot", vendor: "Unknown", category: "crawler" } },
];

const CATEGORY_LABEL: Record<BotCategory, string> = {
  training: "Training bot",
  search_indexing: "Search indexing bot",
  user_action: "User action bot",
  crawler: "Crawler / SEO bot",
};

export function categoryLabel(category: BotCategory): string {
  return CATEGORY_LABEL[category];
}

/** Flat reference list (name/vendor/category) for the "how AI bots work" table in the dashboard. */
export const BOT_REFERENCE: BotInfo[] = BOT_PATTERNS.filter((p) => p.info.name !== "Generic Bot").map((p) => p.info);

/** Returns bot info if the UA matches a known bot/crawler pattern, else null (treat as human). */
export function detectBot(userAgent: string | null | undefined): BotInfo | null {
  if (!userAgent) return null;
  for (const { pattern, info } of BOT_PATTERNS) {
    if (pattern.test(userAgent)) return info;
  }
  return null;
}

export function detectDevice(userAgent: string | null | undefined): string {
  if (!userAgent) return "Unknown";
  const ua = userAgent.toLowerCase();
  if (/ipad|tablet/.test(ua)) return "Tablet";
  if (/mobile|iphone|android/.test(ua)) return "Mobile";
  return "Desktop";
}
