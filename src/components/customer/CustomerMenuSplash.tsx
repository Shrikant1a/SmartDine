"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Sparkles, UtensilsCrossed, Volume2, VolumeX, Mic } from "lucide-react";
import { CUSTOMER_TRANSLATIONS, type Language } from "@/lib/i18n/customer";
import { useWelcomeVoiceNote } from "@/hooks/useWelcomeVoiceNote";

interface CustomerMenuSplashProps {
  restaurantName: string;
  logoUrl?: string | null;
  tableNumber: string;
  lang: Language;
  onFinished: () => void;
}

export function CustomerMenuSplash({
  restaurantName,
  logoUrl,
  tableNumber,
  lang,
  onFinished,
}: CustomerMenuSplashProps) {
  const t = CUSTOMER_TRANSLATIONS[lang];
  const [phase, setPhase] = useState<"enter" | "active" | "exit">("enter");
  const { isPlaying, isBlocked, play, stop } = useWelcomeVoiceNote();

  // Attempt automatic voice greeting playback upon QR scan / splash mount
  useEffect(() => {
    // Small delay to let browser mount audio context
    const audioTimer = setTimeout(() => {
      void play(false);
    }, 150);

    return () => clearTimeout(audioTimer);
  }, [play]);

  useEffect(() => {
    // Start entrance animation
    const enterTimer = setTimeout(() => {
      setPhase("active");
    }, 40);

    // Auto transition to exit after greeting / reveal (~3.4s)
    const exitTimer = setTimeout(() => {
      setPhase("exit");
    }, 3400);

    // Trigger onFinished after smooth fade-out (~500ms)
    const finishTimer = setTimeout(() => {
      onFinished();
    }, 3900);

    return () => {
      clearTimeout(enterTimer);
      clearTimeout(exitTimer);
      clearTimeout(finishTimer);
    };
  }, [onFinished]);

  function handleContainerClick() {
    // If blocked or not yet playing, unlock and play audio on tap
    if (isBlocked || !isPlaying) {
      void play(true);
    }
  }

  function handleSkip(e: React.MouseEvent) {
    e.stopPropagation();
    setPhase("exit");
    setTimeout(onFinished, 300);
  }

  function toggleAudio(e: React.MouseEvent) {
    e.stopPropagation();
    if (isPlaying) {
      stop();
    } else {
      void play(true);
    }
  }

  return (
    <div
      onClick={handleContainerClick}
      className={`fixed inset-0 z-50 flex cursor-pointer select-none flex-col items-center justify-center bg-background/95 backdrop-blur-xl transition-all duration-500 ease-in-out ${
        phase === "exit"
          ? "opacity-0 scale-105 pointer-events-none"
          : "opacity-100 scale-100"
      }`}
      aria-label="Welcome screen"
    >
      {/* Ambient background glow */}
      <div className="absolute h-80 w-80 rounded-full bg-amber-500/15 blur-3xl pointer-events-none animate-pulse" />

      {/* Top audio status pill */}
      <div className="absolute top-6 z-20 flex items-center gap-2">
        <button
          type="button"
          onClick={toggleAudio}
          className="flex items-center gap-2 rounded-full border border-amber-500/30 bg-card/80 px-3.5 py-1.5 text-xs font-medium shadow-md backdrop-blur-md transition-all hover:bg-amber-500/10 active:scale-95"
        >
          {isPlaying ? (
            <>
              <Volume2 className="h-3.5 w-3.5 text-amber-500 animate-pulse" />
              <span className="text-amber-500 font-semibold text-[11px]">
                {t.playingAshokSarafVoice}
              </span>
              <span className="flex items-center gap-0.5 ml-1">
                <span className="h-2 w-0.5 rounded-full bg-amber-500 animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="h-3.5 w-0.5 rounded-full bg-amber-500 animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="h-2 w-0.5 rounded-full bg-amber-500 animate-bounce" style={{ animationDelay: "300ms" }} />
              </span>
            </>
          ) : (
            <>
              <VolumeX className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="text-muted-foreground text-[11px]">
                {t.listenAshokSarafVoice}
              </span>
            </>
          )}
        </button>
      </div>

      <div className="relative z-10 flex flex-col items-center text-center px-6 max-w-sm">
        {/* Animated Brand Logo */}
        <div
          className={`relative mb-5 transition-all duration-700 ease-out ${
            phase === "enter"
              ? "opacity-0 scale-75 -translate-y-4"
              : "opacity-100 scale-100 translate-y-0"
          }`}
        >
          {logoUrl ? (
            <div className="relative h-24 w-24 overflow-hidden rounded-3xl border-2 border-amber-500/30 shadow-2xl shadow-amber-500/20">
              <Image
                src={logoUrl}
                alt={restaurantName}
                fill
                className="object-cover"
                priority
              />
            </div>
          ) : (
            <div className="relative flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-tr from-amber-600 via-amber-500 to-orange-500 shadow-2xl shadow-amber-500/30">
              <UtensilsCrossed className="h-12 w-12 text-white drop-shadow-md" />
              <div className="absolute -inset-1 rounded-3xl bg-amber-400/25 blur-lg" />
            </div>
          )}

          {/* Sparkle badge */}
          <div className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-amber-600 text-white shadow-md">
            <Sparkles className="h-3.5 w-3.5" />
          </div>
        </div>

        {/* Restaurant Name & Table Badge */}
        <div
          className={`space-y-2 transition-all duration-700 delay-100 ease-out ${
            phase === "enter"
              ? "opacity-0 translate-y-3"
              : "opacity-100 translate-y-0"
          }`}
        >
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground drop-shadow-sm">
            {restaurantName}
          </h1>

          <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-1 text-xs font-semibold text-amber-600 dark:text-amber-400">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>
              {t.table} {tableNumber} • {t.digitalMenu}
            </span>
          </div>
        </div>

        {/* Ashok Saraf Greeting Highlight Pill */}
        <div
          className={`mt-5 w-full transition-all duration-700 delay-150 ease-out ${
            phase === "enter"
              ? "opacity-0 scale-90"
              : "opacity-100 scale-100"
          }`}
        >
          <div
            onClick={(e) => {
              e.stopPropagation();
              void play(true);
            }}
            className={`group relative flex items-center justify-center gap-2.5 rounded-2xl border px-4 py-2.5 transition-all ${
              isPlaying
                ? "border-amber-500/60 bg-gradient-to-r from-amber-500/15 via-orange-500/15 to-amber-500/15 shadow-lg shadow-amber-500/10"
                : "border-amber-500/30 bg-card/60 hover:border-amber-500/60 hover:bg-amber-500/5 active:scale-98"
            }`}
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-white shadow-sm">
              <Mic className="h-4 w-4" />
            </div>

            <div className="text-left">
              <p className="text-xs font-bold text-foreground flex items-center gap-1.5">
                <span>&ldquo;Welcome to Dhamalwadi!&rdquo;</span>
                {isPlaying && (
                  <span className="inline-block h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
                )}
              </p>
              <p className="text-[11px] text-muted-foreground">
                {isPlaying
                  ? t.playingAshokSarafVoice
                  : isBlocked
                  ? t.tapToListenVoice
                  : t.welcomeVoiceDesc}
              </p>
            </div>
          </div>
        </div>

        {/* Animated Loading Bar & Status */}
        <div
          className={`mt-6 w-full space-y-2 transition-all duration-700 delay-200 ease-out ${
            phase === "enter"
              ? "opacity-0 translate-y-4"
              : "opacity-100 translate-y-0"
          }`}
        >
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted/60">
            <div
              className={`h-full bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 transition-all duration-3000 ease-out ${
                phase === "enter" ? "w-0" : "w-full"
              }`}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] text-muted-foreground">
            <span className="animate-pulse">{t.openingMenu}</span>
            <button
              type="button"
              onClick={handleSkip}
              className="font-semibold text-amber-600 hover:text-amber-500 dark:text-amber-400 hover:underline"
            >
              Skip &rarr;
            </button>
          </div>
        </div>

        <p className="mt-4 text-[11px] text-muted-foreground/60 transition-opacity duration-300">
          {t.tapToEnter}
        </p>
      </div>
    </div>
  );
}
