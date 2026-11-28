"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Sparkles, UtensilsCrossed, Volume2 } from "lucide-react";
import { CUSTOMER_TRANSLATIONS, type Language } from "@/lib/i18n/customer";
import { useLanguage } from "@/hooks/useLanguage";
import { LanguageSwitcher } from "@/components/shared/LanguageSwitcher";
import { useWelcomeVoiceNote } from "@/hooks/useWelcomeVoiceNote";

interface CustomerMenuSplashProps {
  restaurantName: string;
  logoUrl?: string | null;
  tableNumber: string;
  lang?: Language;
  onFinished: () => void;
}

export function CustomerMenuSplash({
  restaurantName,
  logoUrl,
  tableNumber,
  lang: propLang,
  onFinished,
}: CustomerMenuSplashProps) {
  const { lang: storeLang } = useLanguage();
  const lang = propLang ?? storeLang;
  const t = CUSTOMER_TRANSLATIONS[lang] ?? CUSTOMER_TRANSLATIONS.en;
  const [phase, setPhase] = useState<"enter" | "active" | "exit">("enter");
  const { isPlaying, play } = useWelcomeVoiceNote();

  // Clean table display (prevent duplicate "Table Table T6")
  const displayTable = tableNumber.toLowerCase().startsWith(t.table.toLowerCase())
    ? tableNumber
    : `${t.table} ${tableNumber}`;

  // Attempt immediate voice greeting playback upon QR scan / splash mount
  useEffect(() => {
    void play(false);
  }, [play]);

  // Entrance animation
  useEffect(() => {
    const enterTimer = setTimeout(() => {
      setPhase("active");
    }, 30);
    return () => clearTimeout(enterTimer);
  }, []);

  // If autoplay succeeds (e.g. desktop, webview, or PWA), auto-reveal menu smoothly
  useEffect(() => {
    if (isPlaying) {
      const autoOpenTimer = setTimeout(() => {
        setPhase("exit");
        setTimeout(onFinished, 400);
      }, 2200);
      return () => clearTimeout(autoOpenTimer);
    }
  }, [isPlaying, onFinished]);

  // When user touches or taps anywhere on the screen:
  // Starts audio immediately via user gesture and opens the menu
  function handleScreenTouch() {
    void play(true);
    setPhase("exit");
    setTimeout(onFinished, 400);
  }

  return (
    <div
      onClick={handleScreenTouch}
      className={`fixed inset-0 z-50 flex cursor-pointer select-none flex-col items-center justify-center bg-background/95 backdrop-blur-xl transition-all duration-500 ease-in-out ${
        phase === "exit"
          ? "opacity-0 scale-105 pointer-events-none"
          : "opacity-100 scale-100"
      }`}
      aria-label="Welcome screen"
    >
      {/* Declarative audio element for instant native autoplay on supported browsers */}
      <audio
        src="/audio/welcome-dhamaalwadi.mp3"
        autoPlay
        playsInline
        preload="auto"
        className="hidden"
      />

      {/* Ambient background glow */}
      <div className="absolute h-80 w-80 rounded-full bg-amber-500/15 blur-3xl pointer-events-none animate-pulse" />

      {/* Top Floating Controls: Quick Language Switcher & Voice on Splash */}
      <div
        className="absolute top-4 inset-x-4 z-20 flex items-center justify-between"
        onClick={(e) => e.stopPropagation()}
      >
        <LanguageSwitcher variant="pill" />
        <button
          type="button"
          onClick={() => void play(true)}
          className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-background/80 backdrop-blur px-3 py-1 text-xs font-semibold text-amber-700 shadow-xs hover:bg-background dark:text-amber-300"
        >
          <Volume2 className="h-3.5 w-3.5 text-amber-600" />
          <span>{t.listenAshokSarafVoice}</span>
        </button>
      </div>

      <div className="relative z-10 flex flex-col items-center text-center px-6 max-w-sm w-full">
        {/* Animated Brand Logo - Smoothly opens on scan */}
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
          className={`mt-5 w-full transition-all duration-700 delay-150 ease-out ${
            phase === "enter"
              ? "opacity-0 scale-90"
              : "opacity-100 scale-100"
          }`}
        >
          <div className="relative flex items-center justify-center gap-3 rounded-2xl border border-amber-500/40 bg-card/85 p-3.5 shadow-lg backdrop-blur-md">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-amber-600 to-orange-500 text-white shadow-md">
              <Volume2 className="h-5 w-5 animate-pulse" />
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
                {lang === "mr" ? "अशोक सराफ यांच्या आवाजात स्वागत" : "Ashok Saraf Style Greeting"}
              </p>
            </div>
          </div>
        </div>

        {/* Pulsing Tap / Open Notice */}
        <div
          className={`mt-6 w-full space-y-2 transition-all duration-700 delay-200 ease-out ${
            phase === "enter"
              ? "opacity-0 translate-y-4"
              : "opacity-100 translate-y-0"
          }`}
        >
          <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 py-2.5 px-3">
            <p className="text-xs font-semibold text-amber-600 dark:text-amber-400 animate-pulse">
              {lang === "mr"
                ? "👆 आवाज सुरू करण्यासाठी कुठेही स्पर्श करा"
                : "👆 Tap anywhere to start audio & open menu"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
