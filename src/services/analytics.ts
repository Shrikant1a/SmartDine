import type { Order, OrderItem } from "@/types/database";
import { roundCurrency } from "@/services/pricing";

export interface DailySalesPoint {
  date: string;
  label: string;
  revenue: number;
  orders: number;
}

export interface PopularItemStat {
  name: string;
  quantity: number;
  revenue: number;
}

export interface PaymentSplitStat {
  mode: string;
  label: string;
  count: number;
  amount: number;
}

export interface DashboardAnalytics {
  todaySales: number;
  todayOrders: number;
  todayTotalOrders: number;
  todayPendingOrders: number;
  todayCompletedOrders: number;
  todayCancelledOrders: number;
  todayAverageOrderValue: number;
  todayPaidAmount: number;
  todayPendingPaymentAmount: number;
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  averageOrderValue: number;
  paidAmount: number;
  pendingPaymentAmount: number;
  dailyChart: DailySalesPoint[];
  weeklyChart: DailySalesPoint[];
  popularItems: PopularItemStat[];
  paymentSplit: PaymentSplitStat[];
}

function toIstDateKey(iso: string): string {
  const d = new Date(iso);
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

function formatShortDate(dateKey: string): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(Date.UTC(y, (m ?? 1) - 1, d ?? 1));
  return dt.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

export function computeDashboardAnalytics(
  orders: Order[],
  orderItems: OrderItem[],
  now = new Date(),
): DashboardAnalytics {
  const todayKey = toIstDateKey(now.toISOString());

  let todaySales = 0;
  let todayOrders = 0;
  let todayTotalOrders = 0;
  let todayPendingOrders = 0;
  let todayCompletedOrders = 0;
  let todayCancelledOrders = 0;
  let todayPaidAmount = 0;
  let todayPendingPaymentAmount = 0;
  let todayNonCancelledRevenue = 0;
  let todayNonCancelledCount = 0;

  let pendingOrders = 0;
  let completedOrders = 0;
  let cancelledOrders = 0;
  let nonCancelledRevenue = 0;
  let nonCancelledCount = 0;
  let paidAmount = 0;
  let pendingPaymentAmount = 0;

  const dailyMap = new Map<string, { revenue: number; orders: number }>();

  // Pre-seed last 7 days so chart always shows contiguous timeline
  for (let i = 6; i >= 0; i--) {
    const dt = new Date(now.getTime() - i * 86_400_000);
    const key = toIstDateKey(dt.toISOString());
    dailyMap.set(key, { revenue: 0, orders: 0 });
  }

  const paymentMap = new Map<string, { count: number; amount: number }>([
    ["online", { count: 0, amount: 0 }],
    ["cash_table", { count: 0, amount: 0 }],
    ["counter", { count: 0, amount: 0 }],
  ]);

  const nonCancelledOrderIds = new Set<string>();

  for (const order of orders) {
    const amount = Number(order.total_amount) || 0;
    const dateKey = toIstDateKey(order.created_at);
    const isToday = dateKey === todayKey;

    if (isToday) {
      todayTotalOrders += 1;
    }

    if (order.status === "cancelled") {
      cancelledOrders += 1;
      if (isToday) {
        todayCancelledOrders += 1;
      }
      continue;
    }

    nonCancelledOrderIds.add(order.id);
    nonCancelledCount += 1;
    nonCancelledRevenue += amount;

    if (isToday) {
      todayNonCancelledCount += 1;
      todayNonCancelledRevenue += amount;
      todaySales += amount;
      todayOrders += 1;
    }

    if (order.status === "served") {
      completedOrders += 1;
      if (isToday) {
        todayCompletedOrders += 1;
      }
    } else {
      pendingOrders += 1;
      if (isToday) {
        todayPendingOrders += 1;
      }
    }

    if (order.payment_status === "paid") {
      paidAmount += amount;
      if (isToday) {
        todayPaidAmount += amount;
      }
    } else if (order.payment_status === "pending") {
      pendingPaymentAmount += amount;
      if (isToday) {
        todayPendingPaymentAmount += amount;
      }
    }

    const existingDay = dailyMap.get(dateKey) ?? { revenue: 0, orders: 0 };
    dailyMap.set(dateKey, {
      revenue: roundCurrency(existingDay.revenue + amount),
      orders: existingDay.orders + 1,
    });

    const pEntry = paymentMap.get(order.payment_mode) ?? { count: 0, amount: 0 };
    paymentMap.set(order.payment_mode, {
      count: pEntry.count + 1,
      amount: roundCurrency(pEntry.amount + amount),
    });
  }

  const sortedDays = Array.from(dailyMap.entries()).sort(([a], [b]) =>
    a.localeCompare(b),
  );
  const dailyChart: DailySalesPoint[] = sortedDays.slice(-7).map(([date, v]) => ({
    date,
    label: formatShortDate(date),
    revenue: v.revenue,
    orders: v.orders,
  }));

  // Group into last 4 rolling 7-day buckets for weekly chart
  const weeklyChart: DailySalesPoint[] = [];
  for (let w = 3; w >= 0; w--) {
    const startMs = now.getTime() - (w + 1) * 7 * 86_400_000;
    const endMs = now.getTime() - w * 7 * 86_400_000;
    let rev = 0;
    let cnt = 0;
    for (const order of orders) {
      if (order.status === "cancelled") continue;
      const ms = new Date(order.created_at).getTime();
      if (ms > startMs && ms <= endMs) {
        rev += Number(order.total_amount) || 0;
        cnt += 1;
      }
    }
    weeklyChart.push({
      date: `W-${w}`,
      label: w === 0 ? "This Week" : `${w}w ago`,
      revenue: roundCurrency(rev),
      orders: cnt,
    });
  }

  const itemAgg = new Map<string, { quantity: number; revenue: number }>();
  for (const item of orderItems) {
    if (!nonCancelledOrderIds.has(item.order_id)) continue;
    const prev = itemAgg.get(item.item_name_snapshot) ?? {
      quantity: 0,
      revenue: 0,
    };
    itemAgg.set(item.item_name_snapshot, {
      quantity: prev.quantity + item.quantity,
      revenue: roundCurrency(prev.revenue + Number(item.line_total)),
    });
  }

  const popularItems: PopularItemStat[] = Array.from(itemAgg.entries())
    .map(([name, val]) => ({ name, ...val }))
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 8);

  const MODE_LABELS: Record<string, string> = {
    online: "Online (Razorpay)",
    cash_table: "Cash at Table",
    counter: "Pay at Counter",
  };

  const paymentSplit: PaymentSplitStat[] = Array.from(paymentMap.entries()).map(
    ([mode, val]) => ({
      mode,
      label: MODE_LABELS[mode] ?? mode,
      count: val.count,
      amount: val.amount,
    }),
  );

  return {
    todaySales: roundCurrency(todaySales),
    todayOrders,
    todayTotalOrders,
    todayPendingOrders,
    todayCompletedOrders,
    todayCancelledOrders,
    todayAverageOrderValue:
      todayNonCancelledCount > 0
        ? roundCurrency(todayNonCancelledRevenue / todayNonCancelledCount)
        : 0,
    todayPaidAmount: roundCurrency(todayPaidAmount),
    todayPendingPaymentAmount: roundCurrency(todayPendingPaymentAmount),
    totalOrders: orders.length,
    pendingOrders,
    completedOrders,
    cancelledOrders,
    averageOrderValue:
      nonCancelledCount > 0
        ? roundCurrency(nonCancelledRevenue / nonCancelledCount)
        : 0,
    paidAmount: roundCurrency(paidAmount),
    pendingPaymentAmount: roundCurrency(pendingPaymentAmount),
    dailyChart,
    weeklyChart,
    popularItems,
    paymentSplit,
  };
}

/**
 * Escapes a single CSV field according to RFC 4180 and neutralizes CSV formula injection.
 */
export function escapeCsvCell(raw: string | number | null | undefined): string {
  const str = raw === null || raw === undefined ? "" : String(raw);
  const formulaSafe = /^[=+\-@]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(formulaSafe)) {
    return `"${formulaSafe.replace(/"/g, '""')}"`;
  }
  return formulaSafe;
}

export function buildOrdersCsvReport(
  orders: Array<Order & { table_number?: string }>,
): string {
  const headers = [
    "Order Number",
    "Date (IST)",
    "Table",
    "Order Status",
    "Payment Mode",
    "Payment Status",
    "Subtotal (INR)",
    "Tax (INR)",
    "Service Charge (INR)",
    "Total (INR)",
    "Customer Name",
  ];

  const rows = orders.map((o) =>
    [
      o.order_number,
      new Date(o.created_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }),
      o.table_number ?? "",
      o.status,
      o.payment_mode,
      o.payment_status,
      Number(o.subtotal).toFixed(2),
      Number(o.tax_amount).toFixed(2),
      Number(o.service_charge).toFixed(2),
      Number(o.total_amount).toFixed(2),
      o.customer_name ?? "",
    ]
      .map(escapeCsvCell)
      .join(","),
  );

  return [headers.map(escapeCsvCell).join(","), ...rows].join("\n");
}

export function buildDailySummaryCsvReport(
  orders: Order[],
  referenceNow = new Date(),
): string {
  const dayMap = new Map<
    string,
    {
      date: string;
      dayOfWeek: string;
      totalSales: number;
      completedOrders: number;
      pendingOrders: number;
      cancelledOrders: number;
      totalOrders: number;
      paidAmount: number;
      pendingPaymentAmount: number;
      nonCancelledCount: number;
    }
  >();

  // Determine today in Asia/Kolkata
  const todayStr = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(referenceNow);

  // Determine earliest date to populate
  let earliestDate = todayStr;
  for (const order of orders) {
    if (!order.created_at) continue;
    try {
      const dStr = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(new Date(order.created_at));
      if (dStr < earliestDate) {
        earliestDate = dStr;
      }
    } catch {
      // ignore
    }
  }

  // Pre-fill at least the last 30 days so every calendar day is automatically present
  const thirtyDaysAgo = new Date(referenceNow.getTime() - 30 * 86_400_000);
  const thirtyDaysAgoStr = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(thirtyDaysAgo);

  if (thirtyDaysAgoStr < earliestDate) {
    earliestDate = thirtyDaysAgoStr;
  }

  // Iterate day by day from earliestDate to todayStr (UTC midnight steps avoid DST drift)
  const [startY, startM, startD] = earliestDate.split("-").map(Number);
  const [endY, endM, endD] = todayStr.split("-").map(Number);

  const cur = new Date(Date.UTC(startY, startM - 1, startD));
  const end = new Date(Date.UTC(endY, endM - 1, endD));

  while (cur <= end) {
    const yyyy = cur.getUTCFullYear();
    const mm = String(cur.getUTCMonth() + 1).padStart(2, "0");
    const dd = String(cur.getUTCDate()).padStart(2, "0");
    const dStr = `${yyyy}-${mm}-${dd}`;

    const dayOfWeek = new Intl.DateTimeFormat("en-US", {
      timeZone: "UTC",
      weekday: "long",
    }).format(cur);

    dayMap.set(dStr, {
      date: dStr,
      dayOfWeek,
      totalSales: 0,
      completedOrders: 0,
      pendingOrders: 0,
      cancelledOrders: 0,
      totalOrders: 0,
      paidAmount: 0,
      pendingPaymentAmount: 0,
      nonCancelledCount: 0,
    });

    cur.setUTCDate(cur.getUTCDate() + 1);
  }

  for (const order of orders) {
    if (!order.created_at) continue;
    let dateStr = "";
    try {
      dateStr = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(new Date(order.created_at));
    } catch {
      dateStr = order.created_at.slice(0, 10);
    }

    if (!dayMap.has(dateStr)) {
      let dayOfWeek = "";
      try {
        dayOfWeek = new Intl.DateTimeFormat("en-US", {
          timeZone: "Asia/Kolkata",
          weekday: "long",
        }).format(new Date(order.created_at));
      } catch {
        dayOfWeek = "";
      }

      dayMap.set(dateStr, {
        date: dateStr,
        dayOfWeek,
        totalSales: 0,
        completedOrders: 0,
        pendingOrders: 0,
        cancelledOrders: 0,
        totalOrders: 0,
        paidAmount: 0,
        pendingPaymentAmount: 0,
        nonCancelledCount: 0,
      });
    }

    const entry = dayMap.get(dateStr)!;
    entry.totalOrders += 1;

    const amount = Number(order.total_amount) || 0;

    if (order.status === "cancelled") {
      entry.cancelledOrders += 1;
    } else {
      entry.nonCancelledCount += 1;
      entry.totalSales += amount;

      if (order.status === "served") {
        entry.completedOrders += 1;
      } else {
        // active in kitchen / ready
        entry.pendingOrders += 1;
      }

      if (order.payment_status === "paid") {
        entry.paidAmount += amount;
      } else if (order.payment_status === "pending") {
        entry.pendingPaymentAmount += amount;
      }
    }
  }

  // Sort dates descending (newest day first)
  const sortedDates = Array.from(dayMap.keys()).sort((a, b) => b.localeCompare(a));

  const headers = [
    "Date (DD-MM-YYYY)",
    "Day of Week",
    "Total Sales (INR)",
    "Completed Orders",
    "Pending Orders",
    "Cancelled Orders",
    "Total Orders",
    "Paid Amount (INR)",
    "Pending Payment (INR)",
    "Avg Order Value (INR)",
  ];

  const rows = sortedDates.map((dateKey) => {
    const e = dayMap.get(dateKey)!;
    const aov = e.nonCancelledCount > 0 ? e.totalSales / e.nonCancelledCount : 0;

    // Use Excel text formula ="" so Excel treats the date strictly as text and NEVER shows ######
    const [y, m, d] = dateKey.split("-");
    const rawDate = y && m && d ? `${d}-${m}-${y}` : dateKey;
    const excelTextDate = `="${rawDate}"`;

    return [
      excelTextDate,
      escapeCsvCell(e.dayOfWeek),
      escapeCsvCell(e.totalSales.toFixed(2)),
      escapeCsvCell(e.completedOrders),
      escapeCsvCell(e.pendingOrders),
      escapeCsvCell(e.cancelledOrders),
      escapeCsvCell(e.totalOrders),
      escapeCsvCell(e.paidAmount.toFixed(2)),
      escapeCsvCell(e.pendingPaymentAmount.toFixed(2)),
      escapeCsvCell(aov.toFixed(2)),
    ].join(",");
  });

  // Prepend UTF-8 BOM so Excel opens accents, currency, and dates cleanly without ######
  const BOM = "\uFEFF";
  return BOM + [headers.map(escapeCsvCell).join(","), ...rows].join("\r\n");
}
