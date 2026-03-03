import { runPerplexity } from "./perplexity";
import { runOpenAI } from "./openai";
import { runGemini } from "./gemini";

const ENGINE_MAP = {
  perplexity: runPerplexity,
  openai: runOpenAI,
  gemini: runGemini,
} as const;

export type EngineName = keyof typeof ENGINE_MAP;

export const ENGINE_NAMES: EngineName[] = ["perplexity", "openai", "gemini"];

export async function runEngine(
  engine: string,
  prompt: string
): Promise<string> {
  const run = ENGINE_MAP[engine as EngineName];
  if (!run) throw new Error(`Invalid engine: ${engine}`);
  return run(prompt);
}
