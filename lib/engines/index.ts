import { runPerplexity } from "./perplexity";
import { runOpenAI } from "./openai";
import { runGemini } from "./gemini";
import { runClaude } from "./claude";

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
} as const;

export type EngineName = keyof typeof ENGINE_MAP;

export const ENGINE_NAMES: EngineName[] = ["perplexity", "openai", "gemini", "claude"];

export async function runEngine(
  engine: string,
  prompt: string
): Promise<EngineResult> {
  const run = ENGINE_MAP[engine as EngineName];
  if (!run) throw new Error(`Invalid engine: ${engine}`);
  return run(prompt);
}
