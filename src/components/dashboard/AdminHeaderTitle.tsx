"use client";

import { useAdminLanguage } from "@/hooks/useLanguage";

export function AdminHeaderTitle() {
  const { t } = useAdminLanguage();
  return (
    <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
      {t.liveConsole}
    </h2>
  );
}
