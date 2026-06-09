import axios from "axios";
import type { EngineResult } from "./index";

export async function runPerplexity(prompt: string): Promise<EngineResult> {
  const key = process.env.PERPLEXITY_API_KEY;
  if (!key) throw new Error("PERPLEXITY_API_KEY is not set");

  const res = await axios.post(
    "https://api.perplexity.ai/chat/completions",
    {
      model: "sonar-medium-online",
      messages: [{ role: "user", content: prompt }],
    },
    {
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      timeout: 60_000,
    }
  );

  const content = res.data?.choices?.[0]?.message?.content;
  const citations: string[] = Array.isArray(res.data?.citations)
    ? res.data.citations.filter((c: unknown) => typeof c === "string")
    : [];

  return {
    content: typeof content === "string" ? content : "",
    citations,
  };
}
