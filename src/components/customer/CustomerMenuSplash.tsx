"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Sparkles, UtensilsCrossed, Volume2 } from "lucide-react";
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
  const { isPlaying, play } = useWelcomeVoiceNote();

  // Clean table display (prevent duplicate "Table Table T6")
  const displayTable = tableNumber.toLowerCase().startsWith(t.table.toLowerCase())
    ? tableNumber
    : `${t.table} ${tableNumber}`;

  // Attempt immediate voice greeting playback upon QR scan / splash mount
  useEffect(() => {
    // Try immediate playback on load
    void play(false);
  }, [play]);

  useEffect(() => {
    // Start entrance animation
    const enterTimer = setTimeout(() => {
      setPhase("active");
    }, 40);

    // Auto transition after greeting / reveal (~3.2s)
    const exitTimer = setTimeout(() => {
      setPhase("exit");
    }, 3200);

    // Trigger onFinished after smooth fade-out (~500ms)
    const finishTimer = setTimeout(() => {
      onFinished();
    }, 3700);

    return () => {
      clearTimeout(enterTimer);
      clearTimeout(exitTimer);
      clearTimeout(finishTimer);
    };
  }, [onFinished]);

  function handleUserEnter() {
    // Touching or tapping anywhere unlocks audio instantly and enters
    void play(true);
    setPhase("exit");
    setTimeout(onFinished, 300);
  }

  function handleSkip(e: React.MouseEvent) {
    e.stopPropagation();
    setPhase("exit");
    setTimeout(onFinished, 300);
  }

  return (
    <div
      onClick={handleUserEnter}
      className={`fixed inset-0 z-50 flex cursor-pointer select-none flex-col items-center justify-center bg-background/95 backdrop-blur-xl transition-all duration-500 ease-in-out ${
        phase === "exit"
          ? "opacity-0 scale-105 pointer-events-none"
          : "opacity-100 scale-100"
      }`}
      aria-label="Welcome screen"
    >
      {/* Declarative audio element for browsers supporting native declarative autoplay */}
      <audio
        src="/audio/welcome-dhamaalwadi.mp3"
        autoPlay
        playsInline
        className="hidden"
      />

      {/* Ambient background glow */}
      <div className="absolute h-80 w-80 rounded-full bg-amber-500/15 blur-3xl pointer-events-none animate-pulse" />

      <div className="relative z-10 flex flex-col items-center text-center px-6 max-w-sm">
        {/* Animated Brand Logo */}
        <div
          className={`relative mb-4 transition-all duration-700 ease-out ${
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
              {displayTable} • {t.digitalMenu}
            </span>
          </div>
        </div>

        {/* Ashok Saraf "Welcome to Dhamalwadi" Voice Card */}
        <div
          className={`mt-6 w-full transition-all duration-700 delay-150 ease-out ${
            phase === "enter"
              ? "opacity-0 scale-90"
              : "opacity-100 scale-100"
          }`}
        >
          <div
            className={`group relative flex items-center justify-center gap-3 rounded-2xl border px-4 py-3 shadow-md transition-all ${
              isPlaying
                ? "border-amber-500/60 bg-gradient-to-r from-amber-500/15 via-orange-500/15 to-amber-500/15 shadow-amber-500/20"
                : "border-amber-500/30 bg-card/70 hover:border-amber-500/60 hover:bg-amber-500/5"
            }`}
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-amber-600 to-orange-500 text-white shadow-sm">
              <Volume2 className="h-4 w-4 animate-pulse" />
            </div>

            <div className="text-left">
              <p className="text-xs font-bold text-foreground flex items-center gap-1.5">
                <span>&ldquo;Welcome to Dhamalwadi!&rdquo;</span>
                <span className="flex items-center gap-0.5 ml-1">
                  <span className="h-1.5 w-0.5 rounded-full bg-amber-500 animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="h-2.5 w-0.5 rounded-full bg-amber-500 animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="h-1.5 w-0.5 rounded-full bg-amber-500 animate-bounce" style={{ animationDelay: "300ms" }} />
                </span>
              </p>
              <p className="text-[11px] text-muted-foreground">
                {lang === "mr" ? "अशोक सराफ आवाज • धमाल स्वागत" : "Ashok Saraf Style Voice Greeting"}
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

        {/* Touch / Tap Prompt */}
        <p className="mt-4 text-[11px] font-medium text-amber-600 dark:text-amber-400 animate-pulse">
          {lang === "mr"
            ? "👆 मेन्यू पाहण्यासाठी कुठेही स्पर्श करा"
            : "👆 Tap anywhere to enter menu"}
        </p>
      </div>
    </div>
  );
}
