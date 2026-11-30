"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Bell,
  BellRing,
  Clock,
  ExternalLink,
  Trash2,
  UtensilsCrossed,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { useStaffAlertSound } from "@/hooks/useStaffAlertSound";
import { useAdminLanguage } from "@/hooks/useLanguage";
import { toast } from "sonner";

export interface HeaderNotification {
  id: string;
  type: "order" | "waiter_call" | "payment";
  title: string;
  subtitle: string;
  tableNumber: string;
  timestamp: number; // Date.now() when created
  read: boolean;
  href: string;
}

const NOTIFICATION_TTL_MS = 20 * 60 * 1000; // 20 minutes

function getStorageKey(restaurantId: string): string {
  return `smartdine_admin_notifications_${restaurantId}`;
}

function loadStoredNotifications(restaurantId: string): HeaderNotification[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(getStorageKey(restaurantId));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as HeaderNotification[];
    const cutoff = Date.now() - NOTIFICATION_TTL_MS;
    return parsed.filter((n) => typeof n.timestamp === "number" && n.timestamp >= cutoff);
  } catch {
    return [];
  }
}

function saveStoredNotifications(restaurantId: string, items: HeaderNotification[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(getStorageKey(restaurantId), JSON.stringify(items));
  } catch {
    // ignore
  }
}

function formatMinutesRemaining(timestamp: number, lang: string): string {
  const elapsed = Date.now() - timestamp;
  const remainingMs = Math.max(0, NOTIFICATION_TTL_MS - elapsed);
  const remainingMins = Math.ceil(remainingMs / 60000);
  if (remainingMins <= 1) {
    return lang === "mr" ? "< १ मिनिटात निघून जाईल" : "< 1m left";
  }
  return lang === "mr" ? `${remainingMins} मि. उरले` : `${remainingMins}m left`;
}

function formatRelativeTime(timestamp: number, lang: string): string {
  const elapsed = Math.floor((Date.now() - timestamp) / 1000);
  if (elapsed < 60) {
    return lang === "mr" ? "आत्ताच" : "Just now";
  }
  const mins = Math.floor(elapsed / 60);
  return lang === "mr" ? `${mins} मि. पूर्वी` : `${mins}m ago`;
}

export function AdminNotificationBell({ restaurantId }: { restaurantId: string }) {
  const { lang, t } = useAdminLanguage();
  const { soundEnabled, toggleSound, playOrderChime, playServiceChime } = useStaffAlertSound();
  const [notifications, setNotifications] = useState<HeaderNotification[]>(() =>
    loadStoredNotifications(restaurantId),
  );
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const knownItemIdsRef = useRef<Set<string>>(new Set());

  // Seed known item IDs on mount
  useEffect(() => {
    notifications.forEach((n) => knownItemIdsRef.current.add(n.id));
  }, [notifications]);

  // Save to storage whenever notifications change
  useEffect(() => {
    saveStoredNotifications(restaurantId, notifications);
  }, [restaurantId, notifications]);

  // Prune notifications older than 20 minutes every 10 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      const cutoff = Date.now() - NOTIFICATION_TTL_MS;
      setNotifications((prev) => {
        const fresh = prev.filter((n) => n.timestamp >= cutoff);
        return fresh.length === prev.length ? prev : fresh;
      });
    }, 10000);
    return () => clearInterval(timer);
  }, []);

  // Close dropdown on click outside or escape key
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") setIsOpen(false);
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleEscape);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  // Fetch recent orders & waiter calls placed in the last 20 minutes
  const syncRecentServerActivity = useCallback(async () => {
    try {
      const res = await fetch("/api/kitchen/orders", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      const orders = (data.orders ?? []) as Array<{
        id: string;
        order_number: string;
        table_number: string;
        total_amount: number;
        created_at: string;
        status: string;
      }>;
      const calls = (data.waiterCalls ?? []) as Array<{
        id: string;
        table_number: string;
        note?: string | null;
        created_at: string;
        status: string;
      }>;

      const cutoff = Date.now() - NOTIFICATION_TTL_MS;
      const newItems: HeaderNotification[] = [];

      for (const o of orders) {
        const createdAtMs = new Date(o.created_at).getTime();
        if (createdAtMs >= cutoff && !knownItemIdsRef.current.has(`order-${o.id}`)) {
          knownItemIdsRef.current.add(`order-${o.id}`);
          newItems.push({
            id: `order-${o.id}`,
            type: "order",
            title: lang === "mr" ? `टेबल ${o.table_number || "ग्राहक"} - नवीन ऑर्डर` : `Table ${o.table_number || "Guest"} - New Order`,
            subtitle: `#${o.order_number} • ₹${Number(o.total_amount).toFixed(0)}`,
            tableNumber: o.table_number,
            timestamp: createdAtMs,
            read: false,
            href: "/admin/orders",
          });
        }
      }

      for (const c of calls) {
        const createdAtMs = new Date(c.created_at).getTime();
        if (createdAtMs >= cutoff && !knownItemIdsRef.current.has(`call-${c.id}`)) {
          knownItemIdsRef.current.add(`call-${c.id}`);
          newItems.push({
            id: `call-${c.id}`,
            type: "waiter_call",
            title: lang === "mr" ? `टेबल ${c.table_number || "ग्राहक"} - वेटर कॉल` : `Table ${c.table_number || "Guest"} - Waiter Call`,
            subtitle: c.note || (lang === "mr" ? "मदत हवी आहे" : "Assistance requested"),
            tableNumber: c.table_number,
            timestamp: createdAtMs,
            read: false,
            href: "/admin/waiter",
          });
        }
      }

      if (newItems.length > 0) {
        setNotifications((prev) => {
          const combined = [...newItems, ...prev];
          const fresh = combined.filter((n) => n.timestamp >= cutoff);
          return fresh.sort((a, b) => b.timestamp - a.timestamp);
        });
      }
    } catch {
      // background fetch silent
    }
  }, [lang]);

  // Realtime subscription + background polling
  useEffect(() => {
    const initTimer = setTimeout(() => {
      void syncRecentServerActivity();
    }, 150);

    let channel: ReturnType<ReturnType<typeof createSupabaseBrowserClient>["channel"]> | null = null;
    try {
      const supabase = createSupabaseBrowserClient();
      channel = supabase
        .channel(`admin-header-bell-${restaurantId}`)
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "orders",
            filter: `restaurant_id=eq.${restaurantId}`,
          },
          (payload: { new: { id: string; table_number?: string; order_number?: string; total_amount?: number; created_at?: string } }) => {
            const raw = payload?.new;
            if (raw?.id && !knownItemIdsRef.current.has(`order-${raw.id}`)) {
              knownItemIdsRef.current.add(`order-${raw.id}`);
              const newItem: HeaderNotification = {
                id: `order-${raw.id}`,
                type: "order",
                title: lang === "mr" ? `टेबल ${raw.table_number || "ग्राहक"} - नवीन ऑर्डर` : `Table ${raw.table_number || "Guest"} - New Order`,
                subtitle: `#${raw.order_number ?? "New"} • ₹${Number(raw.total_amount ?? 0).toFixed(0)}`,
                tableNumber: raw.table_number ?? "",
                timestamp: raw.created_at ? new Date(raw.created_at).getTime() : Date.now(),
                read: false,
                href: "/admin/orders",
              };
              setNotifications((prev) => [newItem, ...prev]);
              playOrderChime();
              toast.success(`🔔 ${newItem.title} (${newItem.subtitle})`, { duration: 6000 });
            }
          }
        )
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "waiter_calls",
            filter: `restaurant_id=eq.${restaurantId}`,
          },
          (payload: { new: { id: string; table_number?: string; note?: string; created_at?: string } }) => {
            const raw = payload?.new;
            if (raw?.id && !knownItemIdsRef.current.has(`call-${raw.id}`)) {
              knownItemIdsRef.current.add(`call-${raw.id}`);
              const newItem: HeaderNotification = {
                id: `call-${raw.id}`,
                type: "waiter_call",
                title: lang === "mr" ? `टेबल ${raw.table_number || "ग्राहक"} - वेटर कॉल` : `Table ${raw.table_number || "Guest"} - Waiter Call`,
                subtitle: raw.note || (lang === "mr" ? "मदत हवी आहे" : "Service requested"),
                tableNumber: raw.table_number ?? "",
                timestamp: raw.created_at ? new Date(raw.created_at).getTime() : Date.now(),
                read: false,
                href: "/admin/waiter",
              };
              setNotifications((prev) => [newItem, ...prev]);
              playServiceChime();
              toast.info(`🛎️ ${newItem.title} (${newItem.subtitle})`, { duration: 6000 });
            }
          }
        )
        .subscribe();
    } catch {
      // realtime fallback
    }

    const pollInterval = setInterval(syncRecentServerActivity, 9000);

    return () => {
      clearTimeout(initTimer);
      clearInterval(pollInterval);
      if (channel) {
        try {
          const supabase = createSupabaseBrowserClient();
          void supabase.removeChannel(channel);
        } catch {
          // ignore
        }
      }
    };
  }, [restaurantId, syncRecentServerActivity, playOrderChime, playServiceChime, lang]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  function handleOpenToggle() {
    setIsOpen((prev) => {
      const next = !prev;
      if (next) {
        // Mark as read when opened
        setNotifications((items) => items.map((i) => ({ ...i, read: true })));
      }
      return next;
    });
  }

  function handleClearAll() {
    setNotifications([]);
    saveStoredNotifications(restaurantId, []);
  }

  function handleDismiss(id: string, e: React.MouseEvent) {
    e.stopPropagation();
    e.preventDefault();
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }

  return (
    <div className="relative inline-block" ref={dropdownRef}>
      {/* Bell Trigger Button */}
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={handleOpenToggle}
        aria-label="Notifications"
        className={`relative h-8 w-8 p-0 rounded-lg transition-colors ${
          unreadCount > 0
            ? "border-amber-500/50 bg-amber-500/10 text-amber-700 dark:text-amber-300"
            : "text-muted-foreground hover:text-foreground"
        }`}
      >
        <Bell className={`h-4 w-4 ${unreadCount > 0 ? "animate-wiggle" : ""}`} />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white shadow-sm animate-pulse">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </Button>

      {/* Popover Dropdown (Clean, Self-Contained) */}
      {isOpen && (
        <div className="absolute right-0 top-10 z-50 w-80 sm:w-96 rounded-xl border border-border/80 bg-popover p-0 shadow-2xl backdrop-blur animate-in fade-in-0 zoom-in-95">
          {/* Popover Header */}
          <div className="flex items-center justify-between border-b px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-sm">{t.notifications}</span>
              <Badge variant="secondary" className="text-[11px] font-medium">
                {notifications.length}
              </Badge>
            </div>
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={toggleSound}
                className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
                title={soundEnabled ? "Alert Sound ON" : "Alert Sound MUTED"}
              >
                {soundEnabled ? (
                  <Volume2 className="h-3.5 w-3.5 text-amber-600" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5 text-muted-foreground" />
                )}
              </Button>
              {notifications.length > 0 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleClearAll}
                  className="h-7 px-2 text-xs text-muted-foreground hover:text-rose-600"
                >
                  <Trash2 className="mr-1 h-3 w-3" />
                  {t.clearAll}
                </Button>
              )}
            </div>
          </div>

          {/* Subheader info note */}
          <div className="flex items-center justify-between bg-muted/30 px-4 py-1.5 text-[11px] text-muted-foreground border-b">
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3 text-amber-600" />
              {lang === "mr" ? "सर्व सूचना २० मिनिटांनंतर आपोआप निघून जातात" : "Notifications auto-clear after 20 minutes"}
            </span>
          </div>

          {/* Notification List */}
          <div className="max-h-80 overflow-y-auto divide-y divide-border/40">
            {notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-8 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted/60 text-muted-foreground mb-2">
                  <Bell className="h-5 w-5 opacity-40" />
                </div>
                <p className="text-xs font-medium text-foreground">{t.noNotifications}</p>
                <p className="text-[11px] text-muted-foreground mt-1 max-w-[220px]">
                  {t.noNotificationsSub}
                </p>
              </div>
            ) : (
              notifications.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className="group flex items-start gap-3 p-3 transition-colors hover:bg-muted/50 text-left"
                >
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg mt-0.5 ${
                      item.type === "order"
                        ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                        : "bg-sky-500/15 text-sky-600 dark:text-sky-400"
                    }`}
                  >
                    {item.type === "order" ? (
                      <UtensilsCrossed className="h-4 w-4" />
                    ) : (
                      <BellRing className="h-4 w-4" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <p className="text-xs font-semibold text-foreground truncate">
                        {item.title}
                      </p>
                      <span className="text-[10px] text-muted-foreground whitespace-nowrap">
                        {formatRelativeTime(item.timestamp, lang)}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground truncate mt-0.5">
                      {item.subtitle}
                    </p>
                    <div className="mt-1 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1 rounded bg-amber-500/10 px-1.5 py-0.5 text-[9px] font-medium text-amber-700 dark:text-amber-300">
                        <Clock className="h-2.5 w-2.5" />
                        {formatMinutesRemaining(item.timestamp, lang)}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => handleDismiss(item.id, e)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity p-0.5 text-muted-foreground hover:text-foreground rounded"
                        title="Dismiss"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>

          {/* Popover Footer with Quick Navigation */}
          {notifications.length > 0 && (
            <div className="flex items-center justify-between border-t bg-muted/20 px-4 py-2 text-xs">
              <Link
                href="/admin/orders"
                onClick={() => setIsOpen(false)}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-700 hover:underline dark:text-amber-400"
              >
                <span>{lang === "mr" ? "ऑर्डर्स पहा" : "View Orders"}</span>
                <ExternalLink className="h-3 w-3" />
              </Link>
              <Link
                href="/admin/waiter"
                onClick={() => setIsOpen(false)}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-foreground"
              >
                <span>{lang === "mr" ? "वेटर कॉल्स" : "Waiter Calls"}</span>
                <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
