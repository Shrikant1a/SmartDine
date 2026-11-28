"use client";

import { useCallback, useEffect, useRef } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { useStaffAlertSound } from "@/hooks/useStaffAlertSound";
import { toast } from "sonner";

interface AdminLiveAlertListenerProps {
  restaurantId: string;
}

export function AdminLiveAlertListener({ restaurantId }: AdminLiveAlertListenerProps) {
  const { soundEnabled, toggleSound, playOrderChime, playServiceChime } = useStaffAlertSound();
  const knownOrderIdsRef = useRef<Set<string>>(new Set());
  const knownCallIdsRef = useRef<Set<string>>(new Set());
  const isFirstLoadRef = useRef(true);

  // Poll fallback and snapshot check
  const checkRecentActivity = useCallback(async () => {
    try {
      const res = await fetch("/api/kitchen/orders", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      const orders = data.orders ?? [];
      const calls = data.waiterCalls ?? [];

      if (isFirstLoadRef.current) {
        orders.forEach((o: { id: string }) => knownOrderIdsRef.current.add(o.id));
        calls.forEach((c: { id: string }) => knownCallIdsRef.current.add(c.id));
        isFirstLoadRef.current = false;
        return;
      }

      let newOrderCount = 0;
      let latestTable = "";
      for (const o of orders) {
        if (!knownOrderIdsRef.current.has(o.id)) {
          knownOrderIdsRef.current.add(o.id);
          if (o.status === "new") {
            newOrderCount++;
            latestTable = o.table_number;
          }
        }
      }

      let newCallCount = 0;
      let callNote = "";
      let callTable = "";
      for (const c of calls) {
        if (!knownCallIdsRef.current.has(c.id)) {
          knownCallIdsRef.current.add(c.id);
          if (c.status === "open") {
            newCallCount++;
            callTable = c.table_number;
            callNote = c.note ?? "";
          }
        }
      }

      if (newOrderCount > 0) {
        playOrderChime();
        toast.success(
          `🔔 New Order from Table ${latestTable || "Guest"}!`,
          { duration: 7000 }
        );
      }

      if (newCallCount > 0) {
        playServiceChime();
        toast.info(
          `🛎️ Service Call: Table ${callTable}${callNote ? ` (${callNote})` : ""}`,
          { duration: 7000 }
        );
      }
    } catch {
      // Ignore background fetch errors
    }
  }, [playOrderChime, playServiceChime]);

  useEffect(() => {
    // Initial fetch to seed known IDs
    void checkRecentActivity();

    let channel: ReturnType<ReturnType<typeof createSupabaseBrowserClient>["channel"]> | null = null;
    try {
      const supabase = createSupabaseBrowserClient();
      channel = supabase
        .channel(`admin-live-alerts-${restaurantId}`)
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "orders",
            filter: `restaurant_id=eq.${restaurantId}`,
          },
          (payload: { new: { id: string; table_number?: string; order_number?: string } }) => {
            if (payload?.new?.id && !knownOrderIdsRef.current.has(payload.new.id)) {
              knownOrderIdsRef.current.add(payload.new.id);
              playOrderChime();
              toast.success(
                `🔔 New Order: Table ${payload.new.table_number ?? "Guest"} (#${payload.new.order_number ?? "New"})`,
                { duration: 8000 }
              );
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
          (payload: { new: { id: string; table_number?: string; note?: string } }) => {
            if (payload?.new?.id && !knownCallIdsRef.current.has(payload.new.id)) {
              knownCallIdsRef.current.add(payload.new.id);
              playServiceChime();
              toast.info(
                `🛎️ Service Request: Table ${payload.new.table_number ?? "Guest"}${payload.new.note ? ` (${payload.new.note})` : ""}`,
                { duration: 8000 }
              );
            }
          }
        )
        .subscribe();
    } catch {
      // Fallback to polling
    }

    const interval = setInterval(checkRecentActivity, 8000);

    return () => {
      clearInterval(interval);
      if (channel) {
        try {
          const supabase = createSupabaseBrowserClient();
          void supabase.removeChannel(channel);
        } catch {
          // ignore
        }
      }
    };
  }, [restaurantId, checkRecentActivity, playOrderChime, playServiceChime]);

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={toggleSound}
      title={soundEnabled ? "Alert Sound is ON" : "Alert Sound is MUTED"}
      className={`h-8 gap-1.5 px-2.5 text-xs font-medium transition-all ${
        soundEnabled
          ? "border-amber-500/40 bg-amber-50/80 text-amber-900 hover:bg-amber-100 dark:bg-amber-950/30 dark:text-amber-200"
          : "border-muted bg-muted/30 text-muted-foreground hover:bg-muted/60"
      }`}
    >
      {soundEnabled ? (
        <>
          <Volume2 className="h-3.5 w-3.5 text-amber-600 animate-pulse" />
          <span className="hidden sm:inline">Alerts Active</span>
        </>
      ) : (
        <>
          <VolumeX className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="hidden sm:inline">Muted</span>
        </>
      )}
    </Button>
  );
}
