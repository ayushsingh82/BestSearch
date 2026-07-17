import { runPerplexity } from "./perplexity";
import { runOpenAI } from "./openai";
import { runGemini } from "./gemini";
import { runClaude } from "./claude";
import { runChatGptSearch } from "./chatgptSearch";

export type EngineResult = {
  content: string;
  citations: string[];
};

async function wrapStringEngine(fn: (p: string) => Promise<string>, prompt: string): Promise<EngineResult> {
  const content = await fn(prompt);
  return { content, citations: [] };
}

const ENGINE_MAP = {
  perplexity: runPerplexity,
  openai: (p: string) => wrapStringEngine(runOpenAI, p),
  gemini: (p: string) => wrapStringEngine(runGemini, p),
  claude: runClaude,
  chatgpt_search: runChatGptSearch,
} as const;

export type EngineName = keyof typeof ENGINE_MAP;

export const ENGINE_NAMES: EngineName[] = ["perplexity", "openai", "gemini", "claude", "chatgpt_search"];

export async function runEngine(
  engine: string,
  prompt: string
): Promise<EngineResult> {
  const run = ENGINE_MAP[engine as EngineName];
  if (!run) throw new Error(`Invalid engine: ${engine}`);
  return run(prompt);
}
