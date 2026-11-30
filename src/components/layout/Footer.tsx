"use client";

import { useLanguage } from "@/hooks/useLanguage";

interface FooterProps {
  className?: string;
  hasBottomNav?: boolean;
}

export function Footer({ className = "", hasBottomNav = false }: FooterProps) {
  const { lang } = useLanguage();
  const currentYear = 2026;

  return (
    <footer
      className={`border-t bg-card/60 backdrop-blur-xs py-6 text-center text-xs text-muted-foreground ${
        hasBottomNav ? "pb-24 sm:pb-8" : ""
      } ${className}`}
    >
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-4 sm:flex-row sm:px-6">
        <p className="font-medium text-muted-foreground">
          © {currentYear} Restivo. One Platform. Complete Restaurant Control. {lang === "mr" ? "सर्व हक्क राखीव." : "All rights reserved."}
        </p>

        <p className="flex items-center gap-1.5 font-medium text-foreground/90">
          <span>{lang === "mr" ? "निर्मिती:" : "Built by"}</span>
          <span className="font-bold text-teal-600 dark:text-teal-400">
            ShriTech Pvt. Ltd
          </span>
        </p>
      </div>
    </footer>
  );
}
