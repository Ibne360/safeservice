import { supabaseAdmin } from "@/integrations/supabase/client.server";

export const LANGUAGE_NAMES: Record<string, string> = {
  bn: "Bengali (বাংলা)",
  en: "English",
  hi: "Hindi (हिन्दी)",
  ar: "Arabic (العربية)",
  es: "Spanish (Español)",
  fr: "French (Français)",
};

async function sha(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-1", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function callGateway(texts: string[], lang: string): Promise<string[]> {
  const apiKey = process.env["LOVABLE_API_KEY"];
  if (!apiKey) throw new Error("LOVABLE_API_KEY is not configured");

  const target = LANGUAGE_NAMES[lang] ?? lang;
  const prompt = [
    `Translate each item of the JSON array below into ${target}.`,
    "Rules:",
    "- Keep brand names, product names, platform names, plan names, technical terms, numbers, emails, URLs and codes in their original Latin/English form.",
    "- Translate only natural-language words; keep punctuation, line breaks and markdown structure.",
    "- Never add explanations. Return ONLY a JSON array of strings with exactly the same length and order.",
    "",
    JSON.stringify(texts),
  ].join("\n");

  const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Lovable-API-Key": apiKey,
      "X-Lovable-AIG-SDK": "raw-fetch",
    },
    body: JSON.stringify({
      model: "google/gemini-3-flash",
      messages: [
        { role: "system", content: "You are a precise localization engine for a digital services storefront." },
        { role: "user", content: prompt },
      ],
      temperature: 0,
    }),
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`AI gateway error ${response.status}: ${detail.slice(0, 300)}`);
  }

  const payload = (await response.json()) as { choices?: { message?: { content?: string } }[] };
  const content = payload.choices?.[0]?.message?.content ?? "";
  const match = content.match(/\[[\s\S]*\]/);
  if (!match) return texts;
  const parsed = JSON.parse(match[0]) as unknown;
  if (!Array.isArray(parsed) || parsed.length !== texts.length) return texts;
  return parsed.map((value, index) => (typeof value === "string" && value.trim() ? value : (texts[index] as string)));
}

export async function translateBatch(texts: string[], lang: string): Promise<Record<string, string>> {
  const unique = Array.from(new Set(texts.map((t) => t.trim()).filter(Boolean))).slice(0, 80);
  if (unique.length === 0) return {};

  const keys = await Promise.all(unique.map(async (text) => `${lang}:${await sha(text)}`));
  const byKey = new Map(keys.map((key, index) => [key, unique[index] as string]));

  const result: Record<string, string> = {};
  const { data: cached } = await supabaseAdmin
    .from("translations")
    .select("cache_key, translated")
    .in("cache_key", keys);

  const cachedKeys = new Set<string>();
  for (const row of cached ?? []) {
    const source = byKey.get(row.cache_key);
    if (source) {
      result[source] = row.translated;
      cachedKeys.add(row.cache_key);
    }
  }

  const missing = keys
    .map((key, index) => ({ key, text: unique[index] as string }))
    .filter((item) => !cachedKeys.has(item.key));
  if (missing.length === 0) return result;

  const translated = await callGateway(
    missing.map((m) => m.text),
    lang,
  );

  const rows = missing.map((item, index) => ({
    cache_key: item.key,
    lang,
    source: item.text,
    translated: translated[index] as string,
  }));

  for (const row of rows) result[row.source] = row.translated;
  await supabaseAdmin.from("translations").upsert(rows, { onConflict: "cache_key" });

  return result;
}
