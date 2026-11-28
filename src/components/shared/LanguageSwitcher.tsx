"use client";

import { Languages } from "lucide-react";
import { useLanguage } from "@/hooks/useLanguage";
import { Button } from "@/components/ui/button";

interface LanguageSwitcherProps {
  variant?: "pill" | "button" | "compact";
  className?: string;
}

export function LanguageSwitcher({
  variant = "pill",
  className = "",
}: LanguageSwitcherProps) {
  const { lang, setLang, toggleLang } = useLanguage();

  if (variant === "button") {
    return (
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={toggleLang}
        className={`gap-1.5 border-amber-500/40 bg-amber-50/70 text-amber-900 hover:bg-amber-100 dark:bg-amber-950/30 dark:text-amber-200 text-xs font-semibold ${className}`}
        aria-label="Change language between English and Marathi"
      >
        <Languages className="h-3.5 w-3.5 text-amber-600" />
        <span>{lang === "en" ? "मराठी" : "English"}</span>
      </Button>
    );
  }

  const isCompact = variant === "compact";

  return (
    <div
      className={`inline-flex items-center rounded-full border border-amber-500/35 bg-amber-50/80 p-0.5 shadow-xs dark:bg-amber-950/40 ${className}`}
      role="group"
      aria-label="Language selection"
    >
      <button
        type="button"
        onClick={() => setLang("en")}
        className={`rounded-full transition-all duration-200 font-semibold ${
          isCompact ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs"
        } ${
          lang === "en"
            ? "bg-amber-600 text-white shadow-xs"
            : "text-muted-foreground hover:text-foreground"
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang("mr")}
        className={`rounded-full transition-all duration-200 font-semibold ${
          isCompact ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs"
        } ${
          lang === "mr"
            ? "bg-amber-600 text-white shadow-xs"
            : "text-muted-foreground hover:text-foreground"
        }`}
      >
        मराठी
      </button>
    </div>
  );
}
