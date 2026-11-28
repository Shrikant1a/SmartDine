"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  CUSTOMER_TRANSLATIONS,
  type Language,
  type CustomerTranslations,
} from "@/lib/i18n/customer";

interface LanguageState {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
}

export const useLanguageStore = create<LanguageState>()(
  persist(
    (set) => ({
      lang: "en",
      setLang: (lang) => {
        set({ lang });
        if (typeof window !== "undefined") {
          try {
            localStorage.setItem("smartdine-lang", lang);
          } catch {}
        }
      },
      toggleLang: () =>
        set((state) => {
          const next: Language = state.lang === "en" ? "mr" : "en";
          if (typeof window !== "undefined") {
            try {
              localStorage.setItem("smartdine-lang", next);
            } catch {}
          }
          return { lang: next };
        }),
    }),
    {
      name: "smartdine-lang-storage",
      onRehydrateStorage: () => (state) => {
        if (typeof window !== "undefined" && state) {
          try {
            const legacy = localStorage.getItem("smartdine-lang");
            if (legacy === "en" || legacy === "mr") {
              state.setLang(legacy);
            }
          } catch {}
        }
      },
    },
  ),
);

export function useLanguage() {
  const lang = useLanguageStore((s) => s.lang);
  const setLang = useLanguageStore((s) => s.setLang);
  const toggleLang = useLanguageStore((s) => s.toggleLang);

  const t: CustomerTranslations =
    CUSTOMER_TRANSLATIONS[lang] ?? CUSTOMER_TRANSLATIONS.en;

  return {
    lang,
    setLang,
    toggleLang,
    t,
  };
}
