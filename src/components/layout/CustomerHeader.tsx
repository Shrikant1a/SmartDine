"use client";

import Link from "next/link";
import Image from "next/image";
import { UtensilsCrossed } from "lucide-react";
import { LanguageSwitcher } from "@/components/shared/LanguageSwitcher";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { useLanguage } from "@/hooks/useLanguage";

interface CustomerHeaderProps {
  restaurantName?: string;
  logoUrl?: string | null;
}

export function CustomerHeader({
  restaurantName = "Shri Hotel",
  logoUrl,
}: CustomerHeaderProps) {
  const { lang } = useLanguage();
  const hasValidLogo = Boolean(
    logoUrl && !logoUrl.includes(".htm") && (logoUrl.startsWith("http") || logoUrl.startsWith("/"))
  );

  return (
    <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur shadow-xs">
      <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4">
        <Link
          href="/menu"
          className="flex items-center gap-2.5 transition-opacity hover:opacity-90 min-w-0 max-w-[65%]"
        >
          {hasValidLogo && logoUrl ? (
            <div className="relative h-8 w-8 overflow-hidden rounded-lg border border-border shadow-xs shrink-0">
              <Image
                src={logoUrl}
                alt={restaurantName}
                fill
                className="object-cover"
                sizes="32px"
              />
            </div>
          ) : (
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-600 text-white shadow-xs shrink-0">
              <UtensilsCrossed className="h-4 w-4" />
            </div>
          )}
          <div className="flex flex-col min-w-0">
            <span className="font-bold tracking-tight text-sm sm:text-base leading-tight truncate">
              {restaurantName}
            </span>
            <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground font-medium leading-none">
              <span>{lang === "mr" ? "डिजिटल मेनू आणि टेबल ऑर्डर" : "Table Ordering"}</span>
              <span className="text-muted-foreground/50">•</span>
              <span className="text-[9px] font-semibold text-teal-600 dark:text-teal-400 shrink-0">
                Powered by Restivo
              </span>
            </div>
          </div>
        </Link>

        {/* Global Always-Sticky Controls: Theme & Language */}
        <div className="flex items-center gap-2 shrink-0">
          <ThemeToggle variant="pill" />
          <LanguageSwitcher variant="pill" />
        </div>
      </div>
    </header>
  );
}
