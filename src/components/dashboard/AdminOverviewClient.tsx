"use client";

import Link from "next/link";
import { ArrowRight, BellRing, ChefHat } from "lucide-react";
import { formatINR } from "@/services/pricing";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { OverviewCharts } from "@/components/dashboard/OverviewCharts";
import { useAdminLanguage } from "@/hooks/useLanguage";
import type { DashboardAnalytics } from "@/services/analytics";

export function AdminOverviewClient({ analytics }: { analytics: DashboardAnalytics }) {
  const { lang, t } = useAdminLanguage();

  const kpis = [
    {
      label: t.todaySales,
      value: formatINR(analytics.todaySales),
      sub: `${analytics.todayOrders} ${t.ordersToday}`,
    },
    {
      label: t.todayOrdersTitle,
      value: String(analytics.todayTotalOrders),
      sub: `${analytics.todayCancelledOrders} ${t.todayCancelled}`,
    },
    {
      label: t.todayPendingOrders,
      value: String(analytics.todayPendingOrders),
      sub: t.activeKitchenReady,
    },
    {
      label: t.todayCompletedOrders,
      value: String(analytics.todayCompletedOrders),
      sub: t.todayServed,
    },
    {
      label: t.todayAvgOrderValue,
      value: formatINR(analytics.todayAverageOrderValue),
      sub: `${t.todayPaid}: ${formatINR(analytics.todayPaidAmount)}`,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{t.dashboardOverview}</h1>
        <p className="text-sm text-muted-foreground">{t.dashboardDesc}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {kpis.map((kpi) => (
          <Card key={kpi.label}>
            <CardHeader className="pb-1">
              <CardDescription>{kpi.label}</CardDescription>
              <CardTitle className="text-2xl font-bold">{kpi.value}</CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">{kpi.sub}</CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Access to Live Operations */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Link
          href="/admin/kitchen"
          className="flex items-center justify-between rounded-xl border bg-card p-4 transition-colors hover:border-amber-600/50 hover:bg-muted/40 shadow-sm"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400">
              <ChefHat className="h-6 w-6" />
            </div>
            <div>
              <p className="font-semibold text-sm">{t.openKitchenDisplay}</p>
              <p className="text-xs text-muted-foreground">{t.kitchenSubtitle}</p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-muted-foreground" />
        </Link>

        <Link
          href="/admin/waiter"
          className="flex items-center justify-between rounded-xl border bg-card p-4 transition-colors hover:border-amber-600/50 hover:bg-muted/40 shadow-sm"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <BellRing className="h-6 w-6" />
            </div>
            <div>
              <p className="font-semibold text-sm">{t.openWaiterPortal}</p>
              <p className="text-xs text-muted-foreground">{t.waiterSubtitle}</p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-muted-foreground" />
        </Link>
      </div>

      <OverviewCharts analytics={analytics} />

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t.topDishes}</CardTitle>
            <CardDescription>
              {lang === "mr"
                ? "मागील ३० दिवसांत सर्वाधिक पसंती मिळालेले पदार्थ"
                : "Top-selling items over the last 30 days"}
            </CardDescription>
          </CardHeader>
          <CardContent className="divide-y p-0">
            {analytics.popularItems.length === 0 ? (
              <p className="p-6 text-center text-sm text-muted-foreground">
                {lang === "mr" ? "अजून कोणतीही पूर्ण झालेली ऑर्डर नाही." : "No completed order items yet."}
              </p>
            ) : (
              analytics.popularItems.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between px-5 py-3 text-sm"
                >
                  <div>
                    <p className="font-medium">{item.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.quantity} {lang === "mr" ? "ऑर्डर" : "sold"}
                    </p>
                  </div>
                  <span className="font-semibold">{formatINR(item.revenue)}</span>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              {lang === "mr" ? "पेमेंट पद्धत सारांश" : "Payment Summary"}
            </CardTitle>
            <CardDescription>
              {lang === "mr"
                ? "Razorpay, टेबलवरील रोख व काउंटर पेमेंट विभाजन"
                : "Split across Razorpay, Cash at Table, and Counter"}
            </CardDescription>
          </CardHeader>
          <CardContent className="divide-y p-0">
            {analytics.paymentSplit.map((row) => (
              <div
                key={row.mode}
                className="flex items-center justify-between px-5 py-3 text-sm"
              >
                <div>
                  <p className="font-medium">
                    {lang === "mr"
                      ? row.mode === "cash_table"
                        ? "टेबलवर रोख (Cash at Table)"
                        : row.mode === "counter"
                          ? "काउंटर पेमेंट (Counter Pay)"
                          : "ऑनलाइन (Razorpay UPI/Cards)"
                      : row.label}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {row.count} {lang === "mr" ? "ऑर्डर्स" : "orders"}
                  </p>
                </div>
                <span className="font-semibold">{formatINR(row.amount)}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
