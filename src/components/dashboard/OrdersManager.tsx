"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Banknote, Eye, MessageCircle, MessageSquare, RefreshCw, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { formatINR } from "@/services/pricing";
import { useAdminLanguage } from "@/hooks/useLanguage";
import type { Order, OrderItem } from "@/types/database";
import type { OrderStatus } from "@/constants/roles";
import { toast } from "sonner";

type AdminOrderRow = Order & {
  table_number: string;
  items: OrderItem[];
};

export function OrdersManager({
  initialOrders,
  isOwner = false,
}: {
  initialOrders: AdminOrderRow[];
  isOwner?: boolean;
}) {
  const { t } = useAdminLanguage();
  const [orders, setOrders] = useState<AdminOrderRow[]>(initialOrders);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [paymentFilter, setPaymentFilter] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<AdminOrderRow | null>(null);
  const [shareReceipt, setShareReceipt] = useState<{
    phone: string;
    orderNumber: string;
    whatsappUrl: string;
    smsUrl: string;
    message: string;
    autoEnabled: boolean;
  } | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchLatestOrders = useCallback(async (isManual = false) => {
    try {
      if (isManual) setRefreshing(true);
      const res = await fetch("/api/admin/orders", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.orders)) {
        setOrders(data.orders);
        if (isManual) toast.success("Orders refreshed");
      }
    } catch {
      // Keep existing orders on error
    } finally {
      if (isManual) setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    // Live polling every 30 seconds for newly placed table orders
    const interval = setInterval(() => {
      void fetchLatestOrders(false);
    }, 30000);
    return () => clearInterval(interval);
  }, [fetchLatestOrders]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== "all" && o.status !== statusFilter) return false;
      if (paymentFilter !== "all" && o.payment_status !== paymentFilter)
        return false;
      if (q) {
        const hay =
          `${o.order_number} ${o.table_number} ${o.customer_name ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [orders, statusFilter, paymentFilter, query]);

  async function markCashPaid(order: AdminOrderRow) {
    const res = await fetch(`/api/admin/orders/${order.id}/payment`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paymentStatus: "paid" }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Could not update payment");
      return;
    }
    setOrders((prev) =>
      prev.map((o) =>
        o.id === order.id ? { ...o, payment_status: "paid" } : o,
      ),
    );
    toast.success(`Marked ${order.order_number} as Paid`);
    if (data.shareLinks) {
      setShareReceipt(data.shareLinks);
    }
  }

  async function refundOrder(order: AdminOrderRow) {
    if (!confirm(`Issue refund for ${order.order_number} (${formatINR(order.total_amount)})?`)) {
      return;
    }
    const res = await fetch(`/api/admin/orders/${order.id}/refund`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason: "Owner issued refund from dashboard" }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Refund failed");
      return;
    }
    setOrders((prev) =>
      prev.map((o) =>
        o.id === order.id ? { ...o, payment_status: "refunded" } : o,
      ),
    );
    toast.success(`Refunded ${order.order_number}`);
  }

  async function updateOrderStatus(order: AdminOrderRow, status: OrderStatus) {
    const res = await fetch(`/api/kitchen/orders/${order.id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Could not update order status");
      return;
    }
    setOrders((prev) =>
      prev.map((o) => (o.id === order.id ? { ...o, status } : o)),
    );
    toast.success(`Order ${order.order_number} -> ${status}`);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{t.ordersManagement}</h1>
        <p className="text-sm text-muted-foreground">{t.ordersDesc}</p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-64">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder={t.searchOrdersPlaceholder}
            className="pl-8"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 rounded-md border border-input bg-background px-3 text-sm"
        >
          <option value="all">{t.allOrderStatuses}</option>
          <option value="new">{t.statusNew}</option>
          <option value="preparing">{t.statusPreparing}</option>
          <option value="ready">{t.statusReady}</option>
          <option value="served">{t.statusServed}</option>
          <option value="cancelled">{t.statusCancelled}</option>
        </select>

        <select
          value={paymentFilter}
          onChange={(e) => setPaymentFilter(e.target.value)}
          className="h-9 rounded-md border border-input bg-background px-3 text-sm"
        >
          <option value="all">{t.allPaymentStatuses}</option>
          <option value="pending">{t.paymentPending}</option>
          <option value="paid">{t.paymentPaid}</option>
          <option value="failed">{t.paymentFailed}</option>
          <option value="refunded">{t.paymentRefunded}</option>
        </select>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={refreshing}
          onClick={() => void fetchLatestOrders(true)}
          className="ml-auto gap-1.5"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
          {t.refresh || "Refresh"}
        </Button>
      </div>

      <Card>
        <CardContent className="divide-y p-0">
          {filtered.length === 0 ? (
            <p className="p-10 text-center text-sm text-muted-foreground">
              {t.noOrdersFound}
            </p>
          ) : (
            filtered.map((order) => (
              <div
                key={order.id}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold">{order.order_number}</span>
                    <Badge variant="outline">{t.table} {order.table_number}</Badge>
                    <Badge variant="secondary" className="capitalize">
                      {order.status === "new"
                        ? t.statusNew
                        : order.status === "preparing"
                          ? t.statusPreparing
                          : order.status === "ready"
                            ? t.statusReady
                            : order.status === "served"
                              ? t.statusServed
                              : t.statusCancelled}
                    </Badge>
                    <Badge
                      variant={
                        order.payment_status === "paid" ? "default" : "outline"
                      }
                      className="capitalize"
                    >
                      {order.payment_mode.replace("_", " ")}:{" "}
                      {order.payment_status === "paid"
                        ? t.paymentPaid
                        : order.payment_status === "pending"
                          ? t.paymentPending
                          : order.payment_status === "refunded"
                            ? t.paymentRefunded
                            : t.paymentFailed}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {order.items.length} {t.items} •{" "}
                    {new Date(order.created_at).toLocaleString("en-IN")}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="mr-2 font-bold">
                    {formatINR(order.total_amount)}
                  </span>

                  {order.payment_mode !== "online" &&
                    order.payment_status === "pending" &&
                    order.status !== "cancelled" ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => void markCashPaid(order)}
                    >
                      <Banknote className="mr-1.5 h-3.5 w-3.5 text-emerald-600" />
                      {t.markPaidCash}
                    </Button>
                  ) : null}

                  {isOwner && order.payment_status === "paid" ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => void refundOrder(order)}
                    >
                      {t.refundOrder}
                    </Button>
                  ) : null}

                  {order.status !== "served" && order.status !== "cancelled" ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      className="text-destructive"
                      onClick={() => void updateOrderStatus(order, "cancelled")}
                    >
                      {t.cancelOrder}
                    </Button>
                  ) : null}

                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => setSelectedOrder(order)}
                  >
                    <Eye className="mr-1.5 h-3.5 w-3.5" />
                    Details
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <Dialog
        open={Boolean(selectedOrder)}
        onOpenChange={(o) => !o && setSelectedOrder(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {selectedOrder?.order_number} • Table {selectedOrder?.table_number}
            </DialogTitle>
          </DialogHeader>
          {selectedOrder ? (
            <div className="space-y-3 text-sm">
              {selectedOrder.items.map((it) => (
                <div key={it.id} className="flex justify-between">
                  <div>
                    <p className="font-medium">
                      {it.quantity}x {it.item_name_snapshot}
                      {it.variant_name_snapshot
                        ? ` (${it.variant_name_snapshot})`
                        : ""}
                    </p>
                    {it.special_instructions ? (
                      <p className="text-xs italic text-muted-foreground">
                        {it.special_instructions}
                      </p>
                    ) : null}
                  </div>
                  <span>{formatINR(it.line_total)}</span>
                </div>
              ))}
              <Separator />
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span>{formatINR(selectedOrder.subtotal)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>GST</span>
                <span>{formatINR(selectedOrder.tax_amount)}</span>
              </div>
              <div className="flex justify-between font-bold">
                <span>Total</span>
                <span>{formatINR(selectedOrder.total_amount)}</span>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(shareReceipt)}
        onOpenChange={(open) => !open && setShareReceipt(null)}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              Send Paid Bill ({shareReceipt?.orderNumber})
            </DialogTitle>
          </DialogHeader>
          {shareReceipt ? (
            <div className="space-y-3 text-sm">
              <p className="text-xs text-muted-foreground">
                Customer: <span className="font-semibold text-foreground">{shareReceipt.phone}</span>
                {shareReceipt.autoEnabled
                  ? " • Auto-notification triggered. You can also send manually below:"
                  : " • Tap below to send directly with WhatsApp or SMS (no extra app needed):"}
              </p>
              <pre className="max-h-48 overflow-y-auto whitespace-pre-wrap rounded-lg border bg-muted/30 p-3 font-sans text-xs">
                {shareReceipt.message}
              </pre>
              <div className="grid grid-cols-2 gap-2">
                <a
                  href={shareReceipt.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-md bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  <MessageCircle className="h-4 w-4" />
                  Send via WhatsApp
                </a>
                <a
                  href={shareReceipt.smsUrl}
                  className="inline-flex items-center justify-center gap-1.5 rounded-md bg-amber-600 px-3 py-2 text-xs font-semibold text-white hover:bg-amber-700"
                >
                  <MessageSquare className="h-4 w-4" />
                  Send via SMS
                </a>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
