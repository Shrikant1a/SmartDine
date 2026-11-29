"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ArrowRight, Sparkles, Star, UtensilsCrossed } from "lucide-react";
import { useLanguage } from "@/hooks/useLanguage";
import { LanguageSwitcher } from "@/components/shared/LanguageSwitcher";

interface WebsiteIntroSplashProps {
  restaurantName: string;
  logoUrl?: string | null;
  description?: string | null;
  address?: string | null;
  onFinished: () => void;
}

export function WebsiteIntroSplash({
  restaurantName,
  logoUrl,
  description,
  address,
  onFinished,
}: WebsiteIntroSplashProps) {
  const { lang } = useLanguage();
  const [phase, setPhase] = useState<"enter" | "logo" | "hotel" | "showcase" | "exit">("enter");

  // Step 1: Smooth Logo animation
  useEffect(() => {
    const t1 = setTimeout(() => setPhase("logo"), 50);
    const t2 = setTimeout(() => setPhase("hotel"), 500);
    const t3 = setTimeout(() => setPhase("showcase"), 950);
    const t4 = setTimeout(() => {
      setPhase("exit");
      setTimeout(onFinished, 300);
    }, 2200);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [onFinished]);

  // Instant fast-forward on user tap or skip button
  function handleFastForward(e?: React.MouseEvent) {
    if (e) {
      e.stopPropagation();
    }
    onFinished();
  }

  const hotelImage =
    logoUrl && !logoUrl.includes(".htm")
      ? logoUrl
      : "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1000&auto=format&fit=crop&q=80";

  return (
    <div
      onClick={handleFastForward}
      className={`fixed inset-0 z-50 flex cursor-pointer select-none flex-col items-center justify-center bg-background/95 backdrop-blur-2xl transition-all duration-700 ease-in-out px-4 ${
        phase === "exit"
          ? "opacity-0 scale-105 pointer-events-none"
          : "opacity-100 scale-100"
      }`}
      aria-label="Website Opening Intro"
    >
      {/* Ambient background glows */}
      <div className="absolute h-96 w-96 rounded-full bg-amber-500/15 blur-3xl pointer-events-none animate-pulse" />
      <div className="absolute -top-12 -right-12 h-72 w-72 rounded-full bg-orange-500/10 blur-3xl pointer-events-none" />

      {/* Top Floating Controls: Language Switcher */}
      <div
        className="absolute top-4 inset-x-4 z-20 flex items-center justify-between max-w-4xl mx-auto px-2"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
          <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
            {lang === "mr" ? "अधिकृत हॉटेल पोर्टल" : "Official Hotel Portal"}
          </span>
        </div>
        <LanguageSwitcher variant="pill" />
      </div>

      <div className="relative z-10 flex flex-col items-center text-center max-w-md w-full">
        {/* Step 1: Smooth Animated Hotel Logo */}
        <div
          className={`relative mb-4 transition-all duration-700 ease-out ${
            phase === "enter"
              ? "opacity-0 scale-75 -translate-y-6"
              : "opacity-100 scale-100 translate-y-0"
          }`}
        >
          <div className="relative flex h-24 w-24 sm:h-28 sm:w-28 items-center justify-center rounded-3xl bg-gradient-to-tr from-amber-600 via-amber-500 to-orange-500 shadow-2xl shadow-amber-500/35 border-2 border-amber-400/40">
            <UtensilsCrossed className="h-12 w-12 sm:h-14 sm:w-14 text-white drop-shadow-md animate-pulse" />
            <div className="absolute -inset-1 rounded-3xl bg-amber-400/25 blur-lg" />
          </div>

          {/* Sparkle badge */}
          <div className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full bg-amber-600 text-white shadow-lg border-2 border-background">
            <Sparkles className="h-4 w-4" />
          </div>
        </div>

        {/* Step 2: Smooth Hotel Name & Tagline */}
        <div
          className={`space-y-2 transition-all duration-700 ease-out ${
            phase === "enter" || phase === "logo"
              ? "opacity-0 translate-y-4"
              : "opacity-100 translate-y-0"
          }`}
        >
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground drop-shadow-sm">
            {restaurantName}
          </h1>

          <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1 text-xs font-semibold text-amber-700 dark:text-amber-300">
            <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
            <span>
              {lang === "mr"
                ? "उत्कृष्ट जेवण आणि डिजिटल टेबल ऑर्डरिंग"
                : "Premium Dining & Digital Table Ordering"}
            </span>
          </div>

          {address ? (
            <p className="text-xs text-muted-foreground pt-0.5 line-clamp-1">
              📍 {address}
            </p>
          ) : null}
        </div>

        {/* Step 3: Hotel Showcase Image Card */}
        <div
          className={`mt-5 w-full overflow-hidden rounded-2xl border border-amber-500/25 bg-card/70 backdrop-blur-md shadow-xl transition-all duration-700 ease-out ${
            phase === "showcase"
              ? "opacity-100 translate-y-0 scale-100"
              : "opacity-0 translate-y-6 scale-95 pointer-events-none"
          }`}
        >
          <div className="relative h-44 sm:h-48 w-full overflow-hidden">
            <Image
              src={hotelImage}
              alt={restaurantName}
              fill
              className="object-cover transition-transform duration-1000 ease-out hover:scale-105"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
            <div className="absolute bottom-3 left-4 right-4 text-left text-white">
              <p className="text-sm font-bold leading-tight drop-shadow-sm">
                {restaurantName}
              </p>
              <p className="text-xs text-white/80 line-clamp-1 mt-0.5 drop-shadow-sm">
                {description || (lang === "mr" ? "स्वादिष्ट पदार्थांची मेजवानी" : "Delicious culinary experience")}
              </p>
            </div>
          </div>
        </div>

        {/* Step 4: Opening Progress Bar & Skip Button */}
        <div
          className={`mt-6 w-full space-y-3 transition-all duration-500 ease-out ${
            phase === "showcase"
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-3 pointer-events-none"
          }`}
        >
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-amber-500/20">
            <div
              className={`h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full transition-all duration-1000 ease-linear ${
                phase === "showcase" ? "w-full" : "w-1/4"
              }`}
            />
          </div>

          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-muted-foreground animate-pulse">
              {lang === "mr" ? "वेबसाइट उघडत आहे..." : "Opening Website..."}
            </span>
            <button
              type="button"
              onClick={handleFastForward}
              className="inline-flex items-center gap-1 rounded-full bg-amber-600/10 px-3 py-1 text-amber-700 hover:bg-amber-600 hover:text-white dark:text-amber-300 transition-colors"
            >
              <span>{lang === "mr" ? "थेट उघडा" : "Skip"}</span>
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>

          <p className="text-[11px] text-muted-foreground pt-1">
            {lang === "mr" ? "वेबसाइट पाहण्यासाठी कुठेही स्पर्श करा" : "Tap anywhere to enter website"}
          </p>
        </div>
      </div>
    </div>
  );
}
