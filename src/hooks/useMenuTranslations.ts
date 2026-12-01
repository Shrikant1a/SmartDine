"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Language } from "@/lib/i18n/customer";

const STORAGE_KEY = "restivo-mr-cache-v1";

/**
 * Instant built-in Marathi dictionary for common restaurant categories,
 * dishes, variants, and add-ons so switching to Marathi feels immediate.
 */
const STATIC_MR_MAP: Record<string, string> = {
  starters: "स्टार्टर्स",
  "indian food": "भारतीय पदार्थ",
  "pizza and burger": "पिझ्झा आणि बर्गर",
  beverages: "पेये",
  desserts: "गोड पदार्थ",
  "maharashtrian special thali": "महाराष्ट्रीयन स्पेशल थाळी",
  "maharashtrian special": "महाराष्ट्रीयन स्पेशल",
  "south indian": "साऊथ इंडियन",
  chinese: "चायनीज",
  soups: "सूप",
  salads: "कोशिंबीर व सॅलड",
  breads: "रोटी आणि नान",
  roti: "रोटी",
  biryani: "बिर्याणी",
  thali: "थाळी",
  snacks: "नाश्ता",
  combos: "कॉम्बो",
  "masala chai": "मसाला चहा",
  coffee: "कॉफी",
  "water bottle": "पाण्याची बाटली",
  "watter bottle": "पाण्याची बाटली",
  "paneer pizza": "पनीर पिझ्झा",
  "paneer tikka": "पनीर टिक्का",
  "butter chicken": "बटर चिकन",
  "chicken handi": "चिकन हंडी",
  "dal tadka": "डाळ तडका",
  "veg thali": "व्हेज थाळी",
  "gulab jamun": "गुलाब जामून",
  "misal pav": "मिसळ पाव",
  "vada pav": "वडा पाव",
  "puran poli": "पुरणपोळी",
  small: "लहान",
  medium: "मध्यम",
  large: "मोठा",
  regular: "नियमित",
  half: "हाफ",
  full: "फुल",
  "extra cheese": "एक्स्ट्रा चीज",
  "extra butter": "एक्स्ट्रा बटर",
  "extra pav": "एक्स्ट्रा पाव",
  raita: "रायता",
};

function readCachedMap(): Record<string, string> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === "object"
      ? (parsed as Record<string, string>)
      : {};
  } catch {
    return {};
  }
}

function writeCachedMap(map: Record<string, string>) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore storage quota errors
  }
}

export function useMenuTranslations(texts: string[], lang: Language) {
  const [cache, setCache] = useState<Record<string, string>>(() =>
    readCachedMap(),
  );
  const cacheRef = useRef(cache);
  useEffect(() => {
    cacheRef.current = cache;
  }, [cache]);
  const inFlightRef = useRef<Set<string>>(new Set());

  const normalizedTexts = useMemo(
    () =>
      Array.from(
        new Set(
          texts
            .map((t) => t.trim())
            .filter((t) => t.length > 0 && /[A-Za-z]/.test(t)),
        ),
      ),
    [texts],
  );
  const textsKey = useMemo(() => normalizedTexts.join("\0"), [normalizedTexts]);

  useEffect(() => {
    if (lang !== "mr") return;

    const currentCache = cacheRef.current;
    const missing = normalizedTexts.filter(
      (t) => !currentCache[t] && !inFlightRef.current.has(t),
    );
    if (missing.length === 0) return;

    missing.forEach((t) => inFlightRef.current.add(t));

    void (async () => {
      try {
        const res = await fetch("/api/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            texts: missing.slice(0, 150),
            targetLang: "mr",
          }),
        });
        if (!res.ok) return;
        const data = (await res.json()) as {
          translations?: Record<string, string>;
        };
        const incoming = data.translations;
        if (incoming && Object.keys(incoming).length > 0) {
          setCache((prev) => {
            const next = { ...prev, ...incoming };
            writeCachedMap(next);
            return next;
          });
        }
      } catch {
        // Silently fall back to static dictionary & original text
      } finally {
        missing.forEach((t) => inFlightRef.current.delete(t));
      }
    })();
  }, [lang, textsKey, normalizedTexts]);

  const tr = useCallback(
    (text: string): string => {
      if (lang !== "mr" || !text) return text;
      const trimmed = text.trim();
      if (!trimmed) return text;
      return (
        cache[trimmed] ??
        STATIC_MR_MAP[trimmed.toLowerCase()] ??
        text
      );
    },
    [lang, cache],
  );

  return tr;
}
