import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

const translateRequestSchema = z.object({
  texts: z.array(z.string().min(1).max(500)).min(1).max(150),
  targetLang: z.enum(["mr"]).default("mr"),
});

// In-memory server cache across requests to avoid redundant external calls
const serverTranslationCache = new Map<string, string>();

async function translateSingleToMarathi(text: string): Promise<string | null> {
  const cacheKey = `mr:${text}`;
  const cached = serverTranslationCache.get(cacheKey);
  if (cached) return cached;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4500);
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=mr&dt=t&q=${encodeURIComponent(text)}`;
    const res = await fetch(url, {
      method: "GET",
      signal: controller.signal,
      cache: "force-cache",
    });
    clearTimeout(timeout);

    if (!res.ok) return null;
    const data = (await res.json()) as unknown;
    if (!Array.isArray(data) || !Array.isArray(data[0])) return null;

    const translated = (data[0] as unknown[])
      .map((segment) => (Array.isArray(segment) && typeof segment[0] === "string" ? segment[0] : ""))
      .join("")
      .trim();

    if (!translated) return null;
    if (serverTranslationCache.size > 2000) {
      serverTranslationCache.clear();
    }
    serverTranslationCache.set(cacheKey, translated);
    return translated;
  } catch {
    return null;
  }
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const parsed = translateRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid translation request" },
      { status: 400 },
    );
  }

  const uniqueTexts = Array.from(
    new Set(
      parsed.data.texts
        .map((t) => t.trim())
        .filter((t) => t.length > 0 && /[A-Za-z]/.test(t)),
    ),
  );

  const translations: Record<string, string> = {};
  const toFetch: string[] = [];

  for (const text of uniqueTexts) {
    const cached = serverTranslationCache.get(`mr:${text}`);
    if (cached) {
      translations[text] = cached;
    } else {
      toFetch.push(text);
    }
  }

  // Translate uncached strings in small concurrent chunks
  const CHUNK_SIZE = 12;
  for (let i = 0; i < toFetch.length; i += CHUNK_SIZE) {
    const chunk = toFetch.slice(i, i + CHUNK_SIZE);
    const results = await Promise.all(
      chunk.map(async (text) => ({
        text,
        translated: await translateSingleToMarathi(text),
      })),
    );
    for (const item of results) {
      if (item.translated) {
        translations[item.text] = item.translated;
      }
    }
  }

  return NextResponse.json({ translations });
}
