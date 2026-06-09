import Anthropic from "@anthropic-ai/sdk";
import type { EngineResult } from "./index";

export async function runClaude(prompt: string): Promise<EngineResult> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw new Error("ANTHROPIC_API_KEY is not set");

  const client = new Anthropic({ apiKey: key });
  const message = await client.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 1024,
    messages: [{ role: "user", content: prompt }],
  });

  const block = message.content[0];
  const content = block.type === "text" ? block.text : "";
  return { content, citations: [] };
}
