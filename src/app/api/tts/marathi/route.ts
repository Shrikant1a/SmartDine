import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { checkRateLimit } from "@/lib/security/rate-limit";

const ttsSchema = z.object({
  text: z.string().trim().min(2).max(1200),
});

// Server-side in-memory audio cache keyed by Marathi script
const cloudTtsCache = new Map<string, string>();

export async function POST(request: NextRequest) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const rate = checkRateLimit(`tts-mr:${ip}`, 30, 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { available: false, error: "Too many audio requests" },
        { status: 429 },
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = ttsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { available: false, error: "Invalid text for speech" },
        { status: 400 },
      );
    }

    const text = parsed.data.text;
    const cachedBase64 = cloudTtsCache.get(text);
    if (cachedBase64) {
      return NextResponse.json({
        available: true,
        audioContent: cachedBase64,
        mimeType: "audio/mpeg",
      });
    }

    const googleTtsKey = process.env.GOOGLE_TTS_API_KEY;
    if (!googleTtsKey) {
      return NextResponse.json({
        available: false,
        reason: "CLOUD_TTS_NOT_CONFIGURED",
      });
    }

    const res = await fetch(
      `https://texttospeech.googleapis.com/v1/text:synthesize?key=${encodeURIComponent(googleTtsKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          input: { text },
          voice: {
            languageCode: "mr-IN",
            name: "mr-IN-Standard-A",
            ssmlGender: "FEMALE",
          },
          audioConfig: {
            audioEncoding: "MP3",
            speakingRate: 0.95,
            pitch: 1.0,
          },
        }),
      },
    );

    if (!res.ok) {
      return NextResponse.json({
        available: false,
        reason: "CLOUD_TTS_FAILED",
      });
    }

    const data = (await res.json()) as { audioContent?: string };
    if (!data.audioContent) {
      return NextResponse.json({
        available: false,
        reason: "CLOUD_TTS_EMPTY",
      });
    }

    if (cloudTtsCache.size > 200) {
      cloudTtsCache.clear();
    }
    cloudTtsCache.set(text, data.audioContent);

    return NextResponse.json({
      available: true,
      audioContent: data.audioContent,
      mimeType: "audio/mpeg",
    });
  } catch {
    return NextResponse.json({
      available: false,
      reason: "CLOUD_TTS_ERROR",
    });
  }
}
