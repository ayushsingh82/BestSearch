import OpenAI from "openai";
import type { ResponseOutputText } from "openai/resources/responses/responses";
import type { EngineResult } from "./index";

export async function runChatGptSearch(prompt: string): Promise<EngineResult> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new Error("OPENAI_API_KEY is not set");

  const openai = new OpenAI({ apiKey: key });

  const res = await openai.responses.create({
    model: "gpt-5.6-luna",
    tools: [{ type: "web_search" }],
    input: prompt,
  });

  const content = res.output_text ?? "";

  const citations = new Set<string>();
  for (const item of res.output) {
    if (item.type !== "message") continue;
    for (const part of item.content) {
      if (part.type !== "output_text") continue;
      for (const annotation of part.annotations) {
        if (annotation.type === "url_citation") {
          citations.add((annotation as ResponseOutputText.URLCitation).url);
        }
      }
    }
  }

  return { content, citations: [...citations] };
}
