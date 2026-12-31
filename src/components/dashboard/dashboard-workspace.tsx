"use client";

import * as React from "react";
import { useLocale } from "@/lib/i18n";
import { DashboardHeader } from "./dashboard-header";
import { DashboardStats } from "./dashboard-stats";
import { QuickActions } from "./quick-actions";
import { SalesChart } from "./sales-chart";
import { CategoryDistributionChart } from "./category-distribution-chart";
import { TodayPriorities } from "./today-priorities";
import { RecentSales } from "./recent-sales";
import { LowStockAlerts } from "./low-stock-alerts";
import { RecentRepairs } from "./recent-repairs";

export function DashboardWorkspace() {
  const { isDarija } = useLocale();

  return (
    <div dir={isDarija ? "rtl" : "ltr"} className="space-y-4">
      <DashboardHeader />

      {/* 1. 4 Compact KPIs */}
      <DashboardStats />

      {/* 2. Quick Actions Toolbar */}
      <QuickActions />

      {/* 3. Main Workspace: Desktop 3-col (Sales Trend + Revenue Breakdown + Priorities),
             ordered for Mobile-first reading via CSS order utilities */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="order-2 lg:order-1 lg:col-span-6 xl:col-span-5">
          <SalesChart />
        </div>

        <div className="order-3 lg:order-3 xl:order-2 lg:col-span-12 xl:col-span-4">
          <CategoryDistributionChart />
        </div>

        <div className="order-1 lg:order-2 xl:order-3 lg:col-span-6 xl:col-span-3">
          <TodayPriorities />
        </div>
      </div>

      {/* 4. Recent Activity Panels */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
        <RecentSales />
        <LowStockAlerts />
        <RecentRepairs />
      </div>
    </div>
  );
}
