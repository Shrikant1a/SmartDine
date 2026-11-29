"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { useLanguage } from "@/hooks/useLanguage";
import { Button } from "@/components/ui/button";

const emptySubscribe = () => () => {};

interface ThemeToggleProps {
  variant?: "pill" | "button" | "compact";
  className?: string;
}

export function ThemeToggle({
  variant = "pill",
  className = "",
}: ThemeToggleProps) {
  const isMounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const { resolvedTheme, setTheme } = useTheme();
  const { lang } = useLanguage();

  const isDark = isMounted ? resolvedTheme === "dark" : false;

  const lightTitle = lang === "mr" ? "लाईट थीम (Light Mode)" : "Switch to Light Mode";
  const darkTitle = lang === "mr" ? "डार्क थीम (Dark Mode)" : "Switch to Dark Mode";

  // Prevent layout shift during SSR hydration
  if (!isMounted) {
    if (variant === "button") {
      return (
        <div
          className={`h-8 w-8 rounded-full border border-border bg-muted/40 animate-pulse ${className}`}
          aria-hidden="true"
        />
      );
    }
    const isCompact = variant === "compact";
    return (
      <div
        className={`inline-flex items-center rounded-full border border-border bg-muted/40 p-0.5 animate-pulse ${
          isCompact ? "h-7 w-14" : "h-8 w-16"
        } ${className}`}
        aria-hidden="true"
      />
    );
  }

  // Single button variant
  if (variant === "button") {
    return (
      <Button
        type="button"
        variant="outline"
        size="icon"
        onClick={() => setTheme(isDark ? "light" : "dark")}
        className={`relative h-8 w-8 rounded-full border-amber-500/35 bg-card text-foreground hover:bg-muted/70 transition-transform active:scale-95 ${className}`}
        title={isDark ? lightTitle : darkTitle}
        aria-label={isDark ? lightTitle : darkTitle}
      >
        {isDark ? (
          <Sun className="h-4 w-4 text-amber-400 transition-transform duration-300 hover:rotate-45" />
        ) : (
          <Moon className="h-4 w-4 text-slate-700 transition-transform duration-300 hover:-rotate-12" />
        )}
      </Button>
    );
  }

  const isCompact = variant === "compact";

  // Pill toggle variant (Sun / Moon)
  return (
    <div
      className={`inline-flex items-center rounded-full border border-amber-500/35 bg-amber-50/80 p-0.5 shadow-xs dark:border-border dark:bg-muted/40 ${className}`}
      role="group"
      aria-label={lang === "mr" ? "थीम बदला" : "Change theme"}
    >
      <button
        type="button"
        onClick={() => setTheme("light")}
        className={`flex items-center justify-center rounded-full transition-all duration-200 ${
          isCompact ? "h-6 w-6" : "h-7 w-7"
        } ${
          !isDark
            ? "bg-amber-600 text-white shadow-xs"
            : "text-muted-foreground hover:text-foreground"
        }`}
        title={lightTitle}
        aria-label={lightTitle}
      >
        <Sun className={isCompact ? "h-3.5 w-3.5" : "h-4 w-4"} />
      </button>
      <button
        type="button"
        onClick={() => setTheme("dark")}
        className={`flex items-center justify-center rounded-full transition-all duration-200 ${
          isCompact ? "h-6 w-6" : "h-7 w-7"
        } ${
          isDark
            ? "bg-amber-600 text-white shadow-xs"
            : "text-muted-foreground hover:text-foreground"
        }`}
        title={darkTitle}
        aria-label={darkTitle}
      >
        <Moon className={isCompact ? "h-3.5 w-3.5" : "h-4 w-4"} />
      </button>
    </div>
  );
}
