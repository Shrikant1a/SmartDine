"use client";

import { Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useWelcomeVoiceNote } from "@/hooks/useWelcomeVoiceNote";
import { CUSTOMER_TRANSLATIONS, type Language } from "@/lib/i18n/customer";

interface WelcomeVoiceButtonProps {
  lang: Language;
}

export function WelcomeVoiceButton({ lang }: WelcomeVoiceButtonProps) {
  const { isPlaying, play, stop } = useWelcomeVoiceNote();
  const t = CUSTOMER_TRANSLATIONS[lang];

  function handleClick() {
    if (isPlaying) {
      stop();
    } else {
      void play(true);
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={handleClick}
      title={t.listenAshokSarafVoice}
      className={`gap-1.5 text-xs font-semibold transition-all ${
        isPlaying
          ? "border-amber-500 bg-amber-500/15 text-amber-600 dark:text-amber-400 shadow-sm shadow-amber-500/20"
          : "border-amber-500/40 bg-card hover:bg-amber-500/10 text-foreground"
      }`}
    >
      {isPlaying ? (
        <>
          <Volume2 className="h-3.5 w-3.5 text-amber-500 animate-pulse" />
          <span className="hidden sm:inline">Dhamalwadi</span>
          <span className="flex items-center gap-0.5">
            <span className="h-1.5 w-0.5 rounded-full bg-amber-500 animate-bounce" style={{ animationDelay: "0ms" }} />
            <span className="h-2.5 w-0.5 rounded-full bg-amber-500 animate-bounce" style={{ animationDelay: "150ms" }} />
            <span className="h-1.5 w-0.5 rounded-full bg-amber-500 animate-bounce" style={{ animationDelay: "300ms" }} />
          </span>
        </>
      ) : (
        <>
          <Volume2 className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
          <span>🎙️ {lang === "mr" ? "धमाल आवाज" : "Dhamal Voice"}</span>
        </>
      )}
    </Button>
  );
}
