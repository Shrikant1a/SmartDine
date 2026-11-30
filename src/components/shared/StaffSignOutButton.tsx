"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, Loader2 } from "lucide-react";
import { useAdminLanguage } from "@/hooks/useLanguage";
import { toast } from "sonner";

interface StaffSignOutButtonProps {
  className?: string;
  fullWidth?: boolean;
  onSignedOut?: () => void;
}

export function StaffSignOutButton({
  className = "",
  fullWidth = false,
  onSignedOut,
}: StaffSignOutButtonProps = {}) {
  const router = useRouter();
  const { t } = useAdminLanguage();
  const [loading, setLoading] = useState(false);

  async function handleSignOut() {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" });
      if (!res.ok) {
        toast.error("Could not sign out cleanly. Please try again.");
        return;
      }
      onSignedOut?.();
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Network error while signing out.");
    } finally {
      setLoading(false);
    }
  }

  const defaultClasses = fullWidth
    ? "flex w-full items-center justify-center gap-2 rounded-lg py-2.5 px-3 text-sm font-medium text-red-600 dark:text-red-400 bg-red-50 hover:bg-red-100 dark:bg-red-950/30 dark:hover:bg-red-950/50 border border-red-200 dark:border-red-900/50 transition-colors disabled:pointer-events-none disabled:opacity-50"
    : "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-red-500/10 hover:text-red-400 disabled:pointer-events-none disabled:opacity-50";

  return (
    <button
      onClick={handleSignOut}
      disabled={loading}
      className={className || defaultClasses}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <LogOut className="h-4 w-4" />
      )}
      {t.signOut}
    </button>
  );
}
