"use client";

import type { ComponentType } from "react";
import dynamic from "next/dynamic";
import type { DashboardAnalytics } from "@/services/analytics";

export const DynamicOverviewCharts: ComponentType<{ analytics: DashboardAnalytics }> = dynamic(
  () => import("@/components/dashboard/OverviewCharts").then((mod) => mod.OverviewCharts),
  {
    ssr: false,
    loading: () => (
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="h-72 rounded-xl border border-border/60 bg-card p-6 animate-pulse" />
        <div className="h-72 rounded-xl border border-border/60 bg-card p-6 animate-pulse" />
      </div>
    ),
  },
);
