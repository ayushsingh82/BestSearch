import { runEngine } from "@/lib/engines";

// Preference order for drafting — first configured engine wins.
const ENGINE_FALLBACK_ORDER = ["openai", "claude", "gemini", "perplexity"] as const;

function buildPrompt(args: {
  title: string;
  excerpt: string;
  subreddit: string;
  targetBrand: string;
}): string {
  return `You are drafting a Reddit comment for a human to review and edit before posting — you are NOT posting anything yourself.

Thread in r/${args.subreddit}: "${args.title}"
${args.excerpt ? `Post body: "${args.excerpt}"` : ""}

Brand the human is tracking: "${args.targetBrand}"

Write ONE short reply. Rules:
- Sound like a real, specific Redditor — casual, no corporate tone, no marketing language.
- Only mention "${args.targetBrand}" if it's genuinely relevant and helpful here. Most good replies won't mention it at all — don't force it.
- If you do mention it, disclose the affiliation naturally in the same breath (e.g. "disclaimer, I work on ${args.targetBrand}, but..."). Never write as if an unaffiliated stranger is recommending it — that's undisclosed self-promotion and against Reddit's rules.
- No links, no hashtags, no "check out our site" phrasing.
- 2-4 sentences.

Output only the reply text, nothing else — no preamble, no quotes around it.`;
}

/**
 * Drafts a suggested Reddit reply for a human to review before posting.
 * This function only generates text — it never calls Reddit's submit API.
 */
export async function suggestReply(args: {
  title: string;
  excerpt: string;
  subreddit: string;
  targetBrand: string;
}): Promise<{ reply: string; engine: string }> {
  const prompt = buildPrompt(args);

  let lastError: unknown;
  for (const engine of ENGINE_FALLBACK_ORDER) {
    try {
      const result = await runEngine(engine, prompt);
      const reply = result.content.trim();
      if (reply) return { reply, engine };
    } catch (e) {
      lastError = e;
    }
  }

  throw new Error(
    lastError instanceof Error ? lastError.message : "No AI engine is configured to draft a reply"
  );
}
