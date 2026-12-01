import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

const translateRequestSchema = z.object({
  texts: z.array(z.string().min(1).max(500)).min(1).max(150),
  targetLang: z.enum(["mr"]).default("mr"),
});

// In-memory server cache across requests to avoid redundant external calls
const serverTranslationCache = new Map<string, string>();

async function callGoogleTranslate(query: string): Promise<string | null> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=mr&dt=t&q=${encodeURIComponent(query)}`;
    const res = await fetch(url, {
      method: "GET",
      signal: controller.signal,
      cache: "no-store",
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; RestivoBot/1.0)",
      },
    });
    clearTimeout(timeout);

    if (!res.ok) return null;
    const data = (await res.json()) as unknown;
    if (!Array.isArray(data) || !Array.isArray(data[0])) return null;

    const translated = (data[0] as unknown[])
      .map((segment) =>
        Array.isArray(segment) && typeof segment[0] === "string"
          ? segment[0]
          : "",
      )
      .join("")
      .trim();

    return translated || null;
  } catch {
    return null;
  }
}

async function translateBatchToMarathi(
  texts: string[],
): Promise<Record<string, string>> {
  const result: Record<string, string> = {};
  if (texts.length === 0) return result;

  // Normalize newlines inside each item so we can safely join with "\n"
  const singleLineTexts = texts.map((t) => t.replace(/\r?\n/g, " "));
  const joined = singleLineTexts.join("\n");
  const translatedJoined = await callGoogleTranslate(joined);

  if (translatedJoined) {
    const lines = translatedJoined.split("\n");
    if (lines.length === texts.length) {
      for (let i = 0; i < texts.length; i++) {
        const val = lines[i]?.trim();
        if (val) {
          result[texts[i]] = val;
        }
      }
      return result;
    }
  }

  // Fallback to individual calls if batch line count didn't align
  const singles = await Promise.all(
    texts.map(async (text) => ({
      text,
      translated: await callGoogleTranslate(text),
    })),
  );
  for (const item of singles) {
    if (item.translated) {
      result[item.text] = item.translated;
    }
  }
  return result;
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

  // Translate uncached strings in batches of 10
  const BATCH_SIZE = 10;
  for (let i = 0; i < toFetch.length; i += BATCH_SIZE) {
    const batch = toFetch.slice(i, i + BATCH_SIZE);
    const batchResult = await translateBatchToMarathi(batch);
    if (serverTranslationCache.size > 2000) {
      serverTranslationCache.clear();
    }
    for (const [orig, trans] of Object.entries(batchResult)) {
      serverTranslationCache.set(`mr:${orig}`, trans);
      translations[orig] = trans;
    }
  }

  return NextResponse.json({ translations });
}
