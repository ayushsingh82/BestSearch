import OpenAI from "openai";

export async function runOpenAI(prompt: string): Promise<string> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new Error("OPENAI_API_KEY is not set");

  const openai = new OpenAI({ apiKey: key });

  const res = await openai.chat.completions.create({
    model: "gpt-5.6-luna",
    messages: [{ role: "user", content: prompt }],
  });

  const content = res.choices?.[0]?.message?.content;
  return typeof content === "string" ? content : "";
}
